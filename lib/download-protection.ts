import { NextRequest } from 'next/server';
import { auditLogger } from './audit-logger';
import { ddosProtection } from './ddos-protection';

interface DownloadSession {
  userId?: string;
  ip: string;
  downloads: DownloadAttempt[];
  totalBytes: number;
  firstDownload: number;
  lastDownload: number;
  suspiciousFlags: string[];
}

interface DownloadAttempt {
  modelId: string;
  timestamp: number;
  fileSize: number;
  completed: boolean;
  userAgent: string;
  referer?: string;
}

interface DownloadPattern {
  isBot: boolean;
  isMassDownloader: boolean;
  isSpam: boolean;
  riskScore: number;
  reasons: string[];
}

class DownloadProtection {
  private sessions: Map<string, DownloadSession> = new Map();
  private globalDownloadStats = {
    totalDownloads: 0,
    totalBytes: 0,
    blockedAttempts: 0,
  };

  // Configuration
  private config = {
    // Download limits
    maxDownloadsPerIP: {
      perMinute: 2,
      perHour: 10,
      perDay: 50,
    },
    maxDownloadsPerUser: {
      perMinute: 3,
      perHour: 15,
      perDay: 100,
    },

    // Bandwidth limits
    maxBandwidthPerIP: {
      perHour: 100 * 1024 * 1024, // 100MB
      perDay: 500 * 1024 * 1024,  // 500MB
    },
    maxBandwidthPerUser: {
      perHour: 200 * 1024 * 1024, // 200MB
      perDay: 1024 * 1024 * 1024, // 1GB
    },

    // Pattern detection
    suspiciousPatterns: {
      rapidDownloads: 5, // downloads in 60 seconds
      identicalUserAgents: 10, // same UA from different IPs
      noReferer: 0.8, // 80% downloads without referer
      botUserAgents: [
        /bot/i, /crawl/i, /spider/i, /scraper/i,
        /wget/i, /curl/i, /python/i, /java/i,
        /download/i, /fetch/i, /http/i,
      ],
    },

    // File type restrictions
    allowedExtensions: ['.safetensors', '.ckpt', '.pt', '.bin', '.json', '.txt', '.md'],
    maxFileSize: 10 * 1024 * 1024 * 1024, // 10GB

    // Cooldown periods
    cooldownAfterLimit: 30 * 60 * 1000, // 30 minutes
    cooldownAfterSuspicious: 10 * 60 * 1000, // 10 minutes
  };

  private getSessionKey(request: NextRequest, userId?: string): string {
    const ip = this.getClientIP(request);
    return userId ? `user:${userId}` : `ip:${ip}`;
  }

  private getClientIP(request: NextRequest): string {
    const forwarded = request.headers.get('x-forwarded-for');
    const realIP = request.headers.get('x-real-ip');
    const cfConnectingIP = request.headers.get('cf-connecting-ip');

    return cfConnectingIP ||
           forwarded?.split(',')[0]?.trim() ||
           realIP ||
           request.ip ||
           'unknown';
  }

  private analyzeDownloadPattern(session: DownloadSession, request: NextRequest): DownloadPattern {
    const now = Date.now();
    const userAgent = request.headers.get('user-agent') || '';
    const referer = request.headers.get('referer');

    let riskScore = 0;
    const reasons: string[] = [];

    // Check for bot patterns
    const isBot = this.config.suspiciousPatterns.botUserAgents.some(pattern =>
      pattern.test(userAgent)
    );
    if (isBot) {
      riskScore += 30;
      reasons.push('Bot user agent detected');
    }

    // Rapid download detection
    const recentDownloads = session.downloads.filter(d =>
      now - d.timestamp < 60 * 1000
    ).length;

    if (recentDownloads >= this.config.suspiciousPatterns.rapidDownloads) {
      riskScore += 25;
      reasons.push(`Rapid downloads: ${recentDownloads} in 60 seconds`);
    }

    // Missing referer analysis
    const downloadsWithoutReferer = session.downloads.filter(d => !d.referer).length;
    const noRefererRatio = downloadsWithoutReferer / Math.max(session.downloads.length, 1);

    if (noRefererRatio >= this.config.suspiciousPatterns.noReferer && session.downloads.length >= 5) {
      riskScore += 20;
      reasons.push(`High no-referer ratio: ${Math.round(noRefererRatio * 100)}%`);
    }

    // Bandwidth abuse detection
    const hourlyBytes = session.downloads
      .filter(d => now - d.timestamp < 60 * 60 * 1000)
      .reduce((sum, d) => sum + d.fileSize, 0);

    const limit = session.userId ?
      this.config.maxBandwidthPerUser.perHour :
      this.config.maxBandwidthPerIP.perHour;

    if (hourlyBytes > limit * 0.8) { // 80% of limit
      riskScore += 15;
      reasons.push(`High bandwidth usage: ${Math.round(hourlyBytes / 1024 / 1024)}MB`);
    }

    // Sequential model downloads (potential scraping)
    const uniqueModels = new Set(session.downloads.map(d => d.modelId));
    if (session.downloads.length >= 10 && uniqueModels.size === session.downloads.length) {
      riskScore += 20;
      reasons.push('Sequential unique model downloads detected');
    }

    // Failed download attempts
    const failedAttempts = session.downloads.filter(d => !d.completed).length;
    if (failedAttempts > 5) {
      riskScore += 10;
      reasons.push(`Multiple failed attempts: ${failedAttempts}`);
    }

    const isMassDownloader = riskScore >= 40;
    const isSpam = riskScore >= 60;

    return {
      isBot,
      isMassDownloader,
      isSpam,
      riskScore,
      reasons,
    };
  }

  public checkDownload(
    request: NextRequest,
    modelId: string,
    fileSize: number,
    userId?: string
  ): {
    allowed: boolean;
    reason?: string;
    retryAfter?: number;
    riskScore?: number;
  } {
    const now = Date.now();
    const ip = this.getClientIP(request);
    const userAgent = request.headers.get('user-agent') || 'unknown';
    const referer = request.headers.get('referer');
    const sessionKey = this.getSessionKey(request, userId);

    // First check DDoS protection
    const ddosCheck = ddosProtection.checkDownload(request, fileSize);
    if (!ddosCheck.allowed) {
      return ddosCheck;
    }

    // Initialize or get session
    if (!this.sessions.has(sessionKey)) {
      this.sessions.set(sessionKey, {
        userId,
        ip,
        downloads: [],
        totalBytes: 0,
        firstDownload: now,
        lastDownload: now,
        suspiciousFlags: [],
      });
    }

    const session = this.sessions.get(sessionKey)!;

    // Clean old downloads (sliding window)
    session.downloads = session.downloads.filter(d =>
      now - d.timestamp < 24 * 60 * 60 * 1000 // Keep last 24 hours
    );

    // Check rate limits
    const hourAgo = now - 60 * 60 * 1000;
    const minuteAgo = now - 60 * 1000;
    const dayAgo = now - 24 * 60 * 60 * 1000;

    const downloadsLastMinute = session.downloads.filter(d => d.timestamp > minuteAgo).length;
    const downloadsLastHour = session.downloads.filter(d => d.timestamp > hourAgo).length;
    const downloadsLastDay = session.downloads.filter(d => d.timestamp > dayAgo).length;

    const limits = userId ? this.config.maxDownloadsPerUser : this.config.maxDownloadsPerIP;

    if (downloadsLastMinute >= limits.perMinute) {
      auditLogger.logSecurityViolation('download_rate_limit_minute', {
        ip, userId, modelId, count: downloadsLastMinute, limit: limits.perMinute
      }, ip, userAgent);

      return {
        allowed: false,
        reason: 'Too many downloads per minute',
        retryAfter: 60,
      };
    }

    if (downloadsLastHour >= limits.perHour) {
      auditLogger.logSecurityViolation('download_rate_limit_hour', {
        ip, userId, modelId, count: downloadsLastHour, limit: limits.perHour
      }, ip, userAgent);

      return {
        allowed: false,
        reason: 'Too many downloads per hour',
        retryAfter: 3600,
      };
    }

    if (downloadsLastDay >= limits.perDay) {
      auditLogger.logSecurityViolation('download_rate_limit_day', {
        ip, userId, modelId, count: downloadsLastDay, limit: limits.perDay
      }, ip, userAgent);

      return {
        allowed: false,
        reason: 'Daily download limit exceeded',
        retryAfter: 86400,
      };
    }

    // Check bandwidth limits
    const bytesLastHour = session.downloads
      .filter(d => d.timestamp > hourAgo)
      .reduce((sum, d) => sum + d.fileSize, 0);

    const bytesLastDay = session.downloads
      .filter(d => d.timestamp > dayAgo)
      .reduce((sum, d) => sum + d.fileSize, 0);

    const bandwidthLimits = userId ?
      this.config.maxBandwidthPerUser :
      this.config.maxBandwidthPerIP;

    if (bytesLastHour + fileSize > bandwidthLimits.perHour) {
      auditLogger.logSecurityViolation('download_bandwidth_limit_hour', {
        ip, userId, modelId,
        currentBytes: bytesLastHour,
        requestedSize: fileSize,
        limit: bandwidthLimits.perHour
      }, ip, userAgent);

      return {
        allowed: false,
        reason: 'Hourly bandwidth limit exceeded',
        retryAfter: 3600,
      };
    }

    if (bytesLastDay + fileSize > bandwidthLimits.perDay) {
      auditLogger.logSecurityViolation('download_bandwidth_limit_day', {
        ip, userId, modelId,
        currentBytes: bytesLastDay,
        requestedSize: fileSize,
        limit: bandwidthLimits.perDay
      }, ip, userAgent);

      return {
        allowed: false,
        reason: 'Daily bandwidth limit exceeded',
        retryAfter: 86400,
      };
    }

    // Analyze download patterns
    const pattern = this.analyzeDownloadPattern(session, request);

    // Block spam/bot behavior
    if (pattern.isSpam) {
      auditLogger.logSecurityViolation('download_spam_detected', {
        ip, userId, modelId, pattern
      }, ip, userAgent);

      return {
        allowed: false,
        reason: `Spam behavior detected: ${pattern.reasons.join(', ')}`,
        retryAfter: Math.ceil(this.config.cooldownAfterLimit / 1000),
        riskScore: pattern.riskScore,
      };
    }

    // Log suspicious but allow
    if (pattern.isMassDownloader) {
      auditLogger.logSecurityViolation('download_suspicious_pattern', {
        ip, userId, modelId, pattern
      }, ip, userAgent);

      session.suspiciousFlags.push(...pattern.reasons);
    }

    // Record the download attempt
    session.downloads.push({
      modelId,
      timestamp: now,
      fileSize,
      completed: false, // Will be updated when download completes
      userAgent,
      referer,
    });

    session.totalBytes += fileSize;
    session.lastDownload = now;

    // Update global stats
    this.globalDownloadStats.totalDownloads++;
    this.globalDownloadStats.totalBytes += fileSize;

    return {
      allowed: true,
      riskScore: pattern.riskScore,
    };
  }

  public markDownloadCompleted(
    request: NextRequest,
    modelId: string,
    userId?: string,
    success: boolean = true
  ): void {
    const sessionKey = this.getSessionKey(request, userId);
    const session = this.sessions.get(sessionKey);

    if (session) {
      const download = session.downloads
        .reverse()
        .find(d => d.modelId === modelId && !d.completed);

      if (download) {
        download.completed = success;

        if (success) {
          auditLogger.log({
            userId,
            action: 'download_completed',
            resource: 'model',
            resourceId: modelId,
            ipAddress: this.getClientIP(request),
            userAgent: request.headers.get('user-agent') || 'unknown',
            success: true,
            details: { fileSize: download.fileSize },
          });
        }
      }
    }
  }

  public getSessionStats(request: NextRequest, userId?: string) {
    const sessionKey = this.getSessionKey(request, userId);
    const session = this.sessions.get(sessionKey);

    if (!session) {
      return null;
    }

    const now = Date.now();
    const hourAgo = now - 60 * 60 * 1000;
    const dayAgo = now - 24 * 60 * 60 * 1000;

    return {
      downloadsLastHour: session.downloads.filter(d => d.timestamp > hourAgo).length,
      downloadsLastDay: session.downloads.filter(d => d.timestamp > dayAgo).length,
      bytesLastHour: session.downloads
        .filter(d => d.timestamp > hourAgo)
        .reduce((sum, d) => sum + d.fileSize, 0),
      bytesLastDay: session.downloads
        .filter(d => d.timestamp > dayAgo)
        .reduce((sum, d) => sum + d.fileSize, 0),
      totalDownloads: session.downloads.length,
      totalBytes: session.totalBytes,
      suspiciousFlags: session.suspiciousFlags,
      riskScore: this.analyzeDownloadPattern(session, request).riskScore,
    };
  }

  public getGlobalStats() {
    return {
      ...this.globalDownloadStats,
      activeSessions: this.sessions.size,
    };
  }

  // Clean up old sessions periodically
  public cleanup(): void {
    const now = Date.now();
    const oneDayAgo = now - 24 * 60 * 60 * 1000;

    for (const [key, session] of this.sessions.entries()) {
      if (session.lastDownload < oneDayAgo) {
        this.sessions.delete(key);
      }
    }
  }
}

export const downloadProtection = new DownloadProtection();

// Cleanup every hour
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    downloadProtection.cleanup();
  }, 60 * 60 * 1000);
}