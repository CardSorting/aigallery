import { NextRequest } from 'next/server';
import { auditLogger } from './audit-logger';

interface ThreatLevel {
  level: 'low' | 'medium' | 'high' | 'critical';
  score: number;
  reasons: string[];
}

interface ClientMetrics {
  requestCount: number;
  firstRequest: number;
  lastRequest: number;
  endpoints: Map<string, number>;
  userAgents: Set<string>;
  totalBytes: number;
  suspiciousActivity: string[];
  blocked: boolean;
  blockExpiry?: number;
}

class DDoSProtection {
  private clients: Map<string, ClientMetrics> = new Map();
  private globalMetrics = {
    totalRequests: 0,
    totalBytes: 0,
    blockedIPs: new Set<string>(),
    suspiciousIPs: new Set<string>(),
  };

  // Configuration
  private config = {
    // Basic rate limits
    maxRequestsPerMinute: 60,
    maxRequestsPerHour: 300,
    maxBytesPerHour: 5 * 1024 * 1024 * 1024, // 5GB - allows for large downloads while preventing abuse

    // Burst protection
    burstThreshold: 10, // requests in 10 seconds
    burstWindow: 10 * 1000,

    // Download protection
    maxDownloadsPerHour: 3, // Reduced to prevent abuse while allowing legitimate use
    maxDownloadSizePerHour: 20 * 1024 * 1024 * 1024, // 20GB - accommodates large AI models

    // Threat detection
    maxEndpointsPerMinute: 20,
    maxUserAgentsPerHour: 3,
    suspiciousPatterns: [
      // Common bot patterns
      /bot/i, /crawl/i, /scan/i, /spider/i, /scraper/i,
      // Command line tools
      /curl/i, /wget/i, /python/i, /requests/i, /urllib/i,
      // Headless browsers and automation
      /headless/i, /phantom/i, /selenium/i, /puppeteer/i, /playwright/i,
      // Cloud providers and data centers
      /aws/i, /googlebot/i, /bingbot/i, /facebook/i, /twitter/i,
      // Suspicious patterns
      /hack/i, /exploit/i, /attack/i, /test/i, /monitor/i,
      // Empty or generic user agents
      /^$/, /^mozilla\/4\.0$/, /^mozilla\/5\.0$/, /^java\/1\./i,
    ],

    // Block durations
    tempBlockDuration: 15 * 60 * 1000, // 15 minutes
    mediumBlockDuration: 60 * 60 * 1000, // 1 hour
    longBlockDuration: 24 * 60 * 60 * 1000, // 24 hours
  };

  private getClientIP(request: NextRequest): string {
    const forwarded = request.headers.get('x-forwarded-for');
    const realIP = request.headers.get('x-real-ip');
    const cfConnectingIP = request.headers.get('cf-connecting-ip');

    return cfConnectingIP ||
           forwarded?.split(',')[0]?.trim() ||
           realIP ||
           'unknown';
  }

  private initializeClient(ip: string): ClientMetrics {
    return {
      requestCount: 0,
      firstRequest: Date.now(),
      lastRequest: Date.now(),
      endpoints: new Map(),
      userAgents: new Set(),
      totalBytes: 0,
      suspiciousActivity: [],
      blocked: false,
    };
  }

  private assessThreatLevel(ip: string, request: NextRequest): ThreatLevel {
    const client = this.clients.get(ip);
    if (!client) return { level: 'low', score: 0, reasons: [] };

    let score = 0;
    const reasons: string[] = [];
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;
    const oneMinute = 60 * 1000;

    // Rate-based scoring
    const requestsLastHour = client.requestCount;
    if (requestsLastHour > this.config.maxRequestsPerHour) {
      score += 30;
      reasons.push(`High request rate: ${requestsLastHour}/hour`);
    }

    // Burst detection
    const recentRequests = Array.from(client.endpoints.values())
      .reduce((sum, count) => sum + count, 0);
    if (recentRequests > this.config.burstThreshold) {
      score += 25;
      reasons.push(`Burst activity detected`);
    }

    // Endpoint diversity (potential scanning)
    if (client.endpoints.size > this.config.maxEndpointsPerMinute) {
      score += 20;
      reasons.push(`Too many endpoints accessed: ${client.endpoints.size}`);
    }

    // Enhanced bot detection
    const userAgent = request.headers.get('user-agent') || '';
    const isBot = this.isLikelyBot(request);
    
    if (isBot) {
      score += 30; // Higher penalty for bots
      reasons.push(`Bot detected: ${userAgent.slice(0, 50)}`);
    } else if (this.config.suspiciousPatterns.some(pattern => pattern.test(userAgent))) {
      score += 15;
      reasons.push(`Suspicious user agent: ${userAgent.slice(0, 50)}`);
    }

    // Multiple user agents (bot rotation)
    if (client.userAgents.size > this.config.maxUserAgentsPerHour) {
      score += 20;
      reasons.push(`Multiple user agents: ${client.userAgents.size}`);
    }

    // Bandwidth abuse
    if (client.totalBytes > this.config.maxBytesPerHour) {
      score += 25;
      reasons.push(`Excessive bandwidth: ${(client.totalBytes / 1024 / 1024).toFixed(1)}MB`);
    }

    // Missing common headers (bot behavior)
    const commonHeaders = ['accept', 'accept-language', 'referer'];
    const missingHeaders = commonHeaders.filter(h => !request.headers.get(h));
    if (missingHeaders.length >= 2) {
      score += 10;
      reasons.push(`Missing common headers: ${missingHeaders.join(', ')}`);
    }

    // Determine threat level
    let level: ThreatLevel['level'];
    if (score >= 60) level = 'critical';
    else if (score >= 40) level = 'high';
    else if (score >= 20) level = 'medium';
    else level = 'low';

    return { level, score, reasons };
  }

  private shouldBlock(threat: ThreatLevel): boolean {
    return threat.level === 'critical' ||
           (threat.level === 'high' && threat.score >= 50);
  }

  private getBlockDuration(threat: ThreatLevel): number {
    switch (threat.level) {
      case 'critical': return this.config.longBlockDuration;
      case 'high': return this.config.mediumBlockDuration;
      case 'medium': return this.config.tempBlockDuration;
      default: return 0;
    }
  }

  public checkRequest(request: NextRequest, estimatedBytes: number = 0): {
    allowed: boolean;
    reason?: string;
    retryAfter?: number;
    threat?: ThreatLevel;
  } {
    const ip = this.getClientIP(request);
    const now = Date.now();
    const userAgent = request.headers.get('user-agent') || 'unknown';
    const pathname = new URL(request.url).pathname;

    // Initialize or get client metrics
    if (!this.clients.has(ip)) {
      this.clients.set(ip, this.initializeClient(ip));
    }

    const client = this.clients.get(ip)!;

    // Check if IP is currently blocked
    if (client.blocked && client.blockExpiry && now < client.blockExpiry) {
      const retryAfter = Math.ceil((client.blockExpiry - now) / 1000);
      auditLogger.logSecurityViolation('blocked_ip_attempt', {
        ip,
        pathname,
        userAgent,
        retryAfter,
      }, ip, userAgent);

      return {
        allowed: false,
        reason: 'IP temporarily blocked due to suspicious activity',
        retryAfter,
      };
    }

    // Update client metrics
    client.requestCount++;
    client.lastRequest = now;
    client.userAgents.add(userAgent);
    client.totalBytes += estimatedBytes;

    const endpointCount = client.endpoints.get(pathname) || 0;
    client.endpoints.set(pathname, endpointCount + 1);

    // Clean old metrics (sliding window)
    this.cleanOldMetrics();

    // Assess threat level
    const threat = this.assessThreatLevel(ip, request);

    // Check if we should block this IP
    if (this.shouldBlock(threat)) {
      const blockDuration = this.getBlockDuration(threat);
      client.blocked = true;
      client.blockExpiry = now + blockDuration;
      client.suspiciousActivity.push(...threat.reasons);

      // Log the blocking event
      auditLogger.logSecurityViolation('ip_blocked_ddos', {
        ip,
        threat,
        blockDuration: blockDuration / 1000,
        reasons: threat.reasons,
      }, ip, userAgent);

      this.globalMetrics.blockedIPs.add(ip);

      return {
        allowed: false,
        reason: `IP blocked: ${threat.reasons.join(', ')}`,
        retryAfter: Math.ceil(blockDuration / 1000),
        threat,
      };
    }

    // Log suspicious activity without blocking
    if (threat.level === 'medium' || threat.level === 'high') {
      auditLogger.logSecurityViolation('suspicious_activity', {
        ip,
        threat,
        reasons: threat.reasons,
      }, ip, userAgent);

      this.globalMetrics.suspiciousIPs.add(ip);
    }

    // Update global metrics
    this.globalMetrics.totalRequests++;
    this.globalMetrics.totalBytes += estimatedBytes;

    return {
      allowed: true,
      threat,
    };
  }

  private isLikelyBot(request: NextRequest): boolean {
    const userAgent = request.headers.get('user-agent') || '';
    const accept = request.headers.get('accept') || '';
    const acceptLanguage = request.headers.get('accept-language') || '';
    const acceptEncoding = request.headers.get('accept-encoding') || '';
    const ip = this.getClientIP(request);
    
    // Skip bot detection for localhost/development
    if (ip === '::1' || ip === '127.0.0.1' || ip === 'unknown') {
      return false;
    }
    
    // Check user agent patterns
    const isSuspiciousUA = this.config.suspiciousPatterns.some(pattern => pattern.test(userAgent));
    
    // Check for missing browser headers (bots often don't send these)
    const hasBrowserHeaders = accept.includes('text/html') && 
                             acceptLanguage.length > 0 && 
                             acceptEncoding.includes('gzip');
    
    // Check for automation indicators
    const hasAutomationHeaders = request.headers.get('x-requested-with') === 'XMLHttpRequest' ||
                                !!request.headers.get('x-automation') ||
                                !!request.headers.get('x-bot');
    
    return isSuspiciousUA || !hasBrowserHeaders || hasAutomationHeaders;
  }

  public checkDownload(request: NextRequest, fileSize: number): {
    allowed: boolean;
    reason?: string;
    retryAfter?: number;
  } {
    const ip = this.getClientIP(request);
    const client = this.clients.get(ip);
    const isBot = this.isLikelyBot(request);

    if (!client) {
      // For first-time requests, be more restrictive if it looks like a bot
      if (isBot && fileSize > 100 * 1024 * 1024) { // 100MB threshold for bots
        auditLogger.logSecurityViolation('bot_large_download_blocked', {
          ip,
          fileSize,
          userAgent: request.headers.get('user-agent') || 'unknown',
        }, ip, request.headers.get('user-agent') || 'unknown');

        return {
          allowed: false,
          reason: 'Large download blocked for suspicious client',
          retryAfter: 3600,
        };
      }
      return { allowed: true };
    }

    const now = Date.now();
    const oneHour = 60 * 60 * 1000;

    // More aggressive limits for bots
    const maxDownloads = isBot ? 1 : this.config.maxDownloadsPerHour;
    const maxSize = isBot ? 500 * 1024 * 1024 : this.config.maxDownloadSizePerHour; // 500MB for bots

    // Count downloads in last hour
    const downloadsLastHour = Array.from(client.endpoints.entries())
      .filter(([path]) => path.includes('/download'))
      .reduce((sum, [, count]) => sum + count, 0);

    if (downloadsLastHour >= maxDownloads) {
      auditLogger.logSecurityViolation('download_rate_limit', {
        ip,
        downloadsLastHour,
        limit: maxDownloads,
        isBot,
      }, ip, request.headers.get('user-agent') || 'unknown');

      return {
        allowed: false,
        reason: isBot ? 'Bot download rate limit exceeded' : 'Download rate limit exceeded',
        retryAfter: isBot ? 7200 : 3600, // 2 hours for bots, 1 hour for regular users
      };
    }

    // Check download bandwidth
    if (client.totalBytes + fileSize > maxSize) {
      auditLogger.logSecurityViolation('download_bandwidth_limit', {
        ip,
        currentBytes: client.totalBytes,
        requestedSize: fileSize,
        limit: maxSize,
        isBot,
      }, ip, request.headers.get('user-agent') || 'unknown');

      return {
        allowed: false,
        reason: isBot ? 'Bot bandwidth limit exceeded' : 'Download bandwidth limit exceeded',
        retryAfter: isBot ? 7200 : 3600,
      };
    }

    return { allowed: true };
  }

  private cleanOldMetrics(): void {
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;

    // Clean up old client entries
    for (const [ip, client] of this.clients.entries()) {
      // Remove clients not seen in last hour
      if (now - client.lastRequest > oneHour) {
        this.clients.delete(ip);
        continue;
      }

      // Reset blocked status if expired
      if (client.blocked && client.blockExpiry && now >= client.blockExpiry) {
        client.blocked = false;
        client.blockExpiry = undefined;
        this.globalMetrics.blockedIPs.delete(ip);
      }

      // Reset hourly counters
      if (now - client.firstRequest > oneHour) {
        client.requestCount = Math.max(0, client.requestCount - 10);
        client.totalBytes = Math.max(0, client.totalBytes - (100 * 1024 * 1024)); // Reset by 100MB instead of 10MB
        client.endpoints.clear();
        client.userAgents = new Set([...client.userAgents].slice(-2));
      }
    }
  }

  public getMetrics() {
    const botCount = Array.from(this.clients.values()).filter(client => 
      client.suspiciousActivity.some(activity => activity.includes('Bot detected'))
    ).length;

    return {
      activeClients: this.clients.size,
      blockedIPs: this.globalMetrics.blockedIPs.size,
      suspiciousIPs: this.globalMetrics.suspiciousIPs.size,
      botClients: botCount,
      totalRequests: this.globalMetrics.totalRequests,
      totalBytes: this.globalMetrics.totalBytes,
    };
  }

  public unblockIP(ip: string): boolean {
    const client = this.clients.get(ip);
    if (client && client.blocked) {
      client.blocked = false;
      client.blockExpiry = undefined;
      this.globalMetrics.blockedIPs.delete(ip);
      auditLogger.log({
        action: 'ip_unblocked',
        resourceId: ip,
        ipAddress: 'system',
        userAgent: 'system',
        success: true,
      });
      return true;
    }
    return false;
  }

  public getBlockedIPs(): string[] {
    return Array.from(this.globalMetrics.blockedIPs);
  }
}

export const ddosProtection = new DDoSProtection();