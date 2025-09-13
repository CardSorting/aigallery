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
      /bot/i,
      /crawl/i,
      /scan/i,
      /hack/i,
      /exploit/i,
      /attack/i,
      /curl/i,
      /wget/i,
      /python/i,
      /scraper/i,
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

    // User agent analysis
    const userAgent = request.headers.get('user-agent') || '';
    if (this.config.suspiciousPatterns.some(pattern => pattern.test(userAgent))) {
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

  public checkDownload(request: NextRequest, fileSize: number): {
    allowed: boolean;
    reason?: string;
    retryAfter?: number;
  } {
    const ip = this.getClientIP(request);
    const client = this.clients.get(ip);

    if (!client) {
      return { allowed: true }; // First request, allow it
    }

    const now = Date.now();
    const oneHour = 60 * 60 * 1000;

    // Count downloads in last hour
    const downloadsLastHour = Array.from(client.endpoints.entries())
      .filter(([path]) => path.includes('/download'))
      .reduce((sum, [, count]) => sum + count, 0);

    if (downloadsLastHour >= this.config.maxDownloadsPerHour) {
      auditLogger.logSecurityViolation('download_rate_limit', {
        ip,
        downloadsLastHour,
        limit: this.config.maxDownloadsPerHour,
      }, ip, request.headers.get('user-agent') || 'unknown');

      return {
        allowed: false,
        reason: 'Download rate limit exceeded',
        retryAfter: 3600, // 1 hour
      };
    }

    // Check download bandwidth
    if (client.totalBytes + fileSize > this.config.maxDownloadSizePerHour) {
      auditLogger.logSecurityViolation('download_bandwidth_limit', {
        ip,
        currentBytes: client.totalBytes,
        requestedSize: fileSize,
        limit: this.config.maxDownloadSizePerHour,
      }, ip, request.headers.get('user-agent') || 'unknown');

      return {
        allowed: false,
        reason: 'Download bandwidth limit exceeded',
        retryAfter: 3600, // 1 hour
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
    return {
      activeClients: this.clients.size,
      blockedIPs: this.globalMetrics.blockedIPs.size,
      suspiciousIPs: this.globalMetrics.suspiciousIPs.size,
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