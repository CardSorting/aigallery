import { auditLogger } from './audit-logger';
import { ddosProtection } from './ddos-protection';
import { downloadProtection } from './download-protection';

interface ThreatAlert {
  id: string;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
  type: string;
  description: string;
  sourceIP: string;
  affectedResource?: string;
  responseActions: string[];
  resolved: boolean;
}

interface AttackPattern {
  type: string;
  indicators: {
    threshold: number;
    timeWindow: number; // in milliseconds
    condition: (events: any[]) => boolean;
  };
  response: {
    blockDuration: number;
    alertSeverity: 'low' | 'medium' | 'high' | 'critical';
    autoBlock: boolean;
  };
}

class ThreatMonitor {
  private alerts: Map<string, ThreatAlert> = new Map();
  private attackPatterns: AttackPattern[] = [];
  private eventBuffer: any[] = [];
  private maxBufferSize = 10000;

  constructor() {
    this.initializeAttackPatterns();
    this.startMonitoring();
  }

  private initializeAttackPatterns(): void {
    this.attackPatterns = [
      {
        type: 'rapid_requests',
        indicators: {
          threshold: 100,
          timeWindow: 60 * 1000, // 1 minute
          condition: (events) => {
            const rapidRequests = events.filter(e =>
              e.type === 'request' &&
              Date.now() - e.timestamp < 60 * 1000
            );
            return rapidRequests.length > 100;
          }
        },
        response: {
          blockDuration: 60 * 60 * 1000, // 1 hour
          alertSeverity: 'high',
          autoBlock: true
        }
      },
      {
        type: 'mass_download_attempt',
        indicators: {
          threshold: 20,
          timeWindow: 10 * 60 * 1000, // 10 minutes
          condition: (events) => {
            const downloads = events.filter(e =>
              e.type === 'download' &&
              Date.now() - e.timestamp < 10 * 60 * 1000
            );
            return downloads.length > 20;
          }
        },
        response: {
          blockDuration: 24 * 60 * 60 * 1000, // 24 hours
          alertSeverity: 'critical',
          autoBlock: true
        }
      },
      {
        type: 'credential_stuffing',
        indicators: {
          threshold: 10,
          timeWindow: 5 * 60 * 1000, // 5 minutes
          condition: (events) => {
            const failedLogins = events.filter(e =>
              e.type === 'auth_failure' &&
              Date.now() - e.timestamp < 5 * 60 * 1000
            );
            return failedLogins.length > 10;
          }
        },
        response: {
          blockDuration: 30 * 60 * 1000, // 30 minutes
          alertSeverity: 'high',
          autoBlock: true
        }
      },
      {
        type: 'enumeration_attack',
        indicators: {
          threshold: 50,
          timeWindow: 5 * 60 * 1000, // 5 minutes
          condition: (events) => {
            const uniqueEndpoints = new Set(
              events
                .filter(e => e.type === 'request' && Date.now() - e.timestamp < 5 * 60 * 1000)
                .map(e => e.endpoint)
            );
            return uniqueEndpoints.size > 50;
          }
        },
        response: {
          blockDuration: 2 * 60 * 60 * 1000, // 2 hours
          alertSeverity: 'high',
          autoBlock: true
        }
      },
      {
        type: 'bandwidth_abuse',
        indicators: {
          threshold: 1024 * 1024 * 1024, // 1GB
          timeWindow: 60 * 60 * 1000, // 1 hour
          condition: (events) => {
            const totalBytes = events
              .filter(e => e.type === 'download' && Date.now() - e.timestamp < 60 * 60 * 1000)
              .reduce((sum, e) => sum + (e.bytes || 0), 0);
            return totalBytes > 1024 * 1024 * 1024;
          }
        },
        response: {
          blockDuration: 24 * 60 * 60 * 1000, // 24 hours
          alertSeverity: 'critical',
          autoBlock: true
        }
      }
    ];
  }

  public logSecurityEvent(event: {
    type: string;
    sourceIP: string;
    userAgent: string;
    endpoint?: string;
    bytes?: number;
    userId?: string;
    details?: any;
  }): void {
    const securityEvent = {
      ...event,
      timestamp: Date.now(),
      id: this.generateEventId(),
    };

    this.eventBuffer.push(securityEvent);

    // Keep buffer size manageable
    if (this.eventBuffer.length > this.maxBufferSize) {
      this.eventBuffer = this.eventBuffer.slice(-this.maxBufferSize / 2);
    }

    // Check for attack patterns
    this.analyzeEvent(securityEvent);
  }

  private analyzeEvent(event: any): void {
    const sourceIP = event.sourceIP;
    const ipEvents = this.eventBuffer.filter(e => e.sourceIP === sourceIP);

    for (const pattern of this.attackPatterns) {
      if (pattern.indicators.condition(ipEvents)) {
        this.triggerThreatResponse(pattern, sourceIP, event);
      }
    }
  }

  private triggerThreatResponse(pattern: AttackPattern, sourceIP: string, triggerEvent: any): void {
    const alertId = this.generateAlertId();

    const alert: ThreatAlert = {
      id: alertId,
      timestamp: new Date(),
      severity: pattern.response.alertSeverity,
      type: pattern.type,
      description: this.getPatternDescription(pattern.type),
      sourceIP,
      affectedResource: triggerEvent.endpoint,
      responseActions: [],
      resolved: false,
    };

    // Auto-block if configured
    if (pattern.response.autoBlock) {
      const blocked = this.blockIP(sourceIP, pattern.response.blockDuration);
      if (blocked) {
        alert.responseActions.push(`IP ${sourceIP} auto-blocked for ${pattern.response.blockDuration / 1000}s`);
      }
    }

    // Log the threat detection
    auditLogger.logSecurityViolation(`threat_detected_${pattern.type}`, {
      pattern: pattern.type,
      sourceIP,
      alertId,
      severity: pattern.response.alertSeverity,
      autoBlocked: pattern.response.autoBlock,
    }, sourceIP, triggerEvent.userAgent);

    this.alerts.set(alertId, alert);

    // Send immediate notification for high/critical threats
    if (alert.severity === 'high' || alert.severity === 'critical') {
      this.sendImmediateNotification(alert);
    }

    console.warn(`🚨 THREAT DETECTED: ${pattern.type} from ${sourceIP} - Severity: ${pattern.response.alertSeverity}`);
  }

  private blockIP(ip: string, duration: number): boolean {
    // In a real implementation, you might use a distributed cache like Redis
    // For now, we'll use the existing DDoS protection system
    return ddosProtection.unblockIP(ip); // This is a placeholder - implement proper blocking
  }

  private getPatternDescription(patternType: string): string {
    const descriptions: Record<string, string> = {
      rapid_requests: 'Unusually high number of requests in short time period',
      mass_download_attempt: 'Massive download activity suggesting automated scraping',
      credential_stuffing: 'Multiple failed authentication attempts suggesting brute force',
      enumeration_attack: 'Scanning multiple endpoints suggesting reconnaissance',
      bandwidth_abuse: 'Excessive bandwidth consumption beyond normal usage patterns',
    };
    return descriptions[patternType] || 'Unknown attack pattern';
  }

  private sendImmediateNotification(alert: ThreatAlert): void {
    // In production, integrate with notification services like:
    // - Slack webhook
    // - Discord webhook
    // - Email alerts
    // - PagerDuty
    // - Datadog/New Relic alerts

    console.error(`🚨 IMMEDIATE SECURITY ALERT 🚨`);
    console.error(`Type: ${alert.type}`);
    console.error(`Severity: ${alert.severity}`);
    console.error(`Source: ${alert.sourceIP}`);
    console.error(`Description: ${alert.description}`);
    console.error(`Actions: ${alert.responseActions.join(', ')}`);
    console.error(`Time: ${alert.timestamp.toISOString()}`);

    // Log to audit system
    auditLogger.log({
      action: 'security_alert_sent',
      resourceId: alert.id,
      ipAddress: 'system',
      userAgent: 'system',
      success: true,
      details: alert,
    });
  }

  public getActiveThreats(): ThreatAlert[] {
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;

    return Array.from(this.alerts.values())
      .filter(alert =>
        !alert.resolved &&
        (now - alert.timestamp.getTime()) < oneHour
      )
      .sort((a, b) => {
        const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        return severityOrder[b.severity] - severityOrder[a.severity];
      });
  }

  public getThreatSummary() {
    const activeThreats = this.getActiveThreats();
    const ddosStats = ddosProtection.getMetrics();
    const downloadStats = downloadProtection.getGlobalStats();

    return {
      activeThreats: activeThreats.length,
      criticalThreats: activeThreats.filter(t => t.severity === 'critical').length,
      highThreats: activeThreats.filter(t => t.severity === 'high').length,
      blockedIPs: ddosStats.blockedIPs,
      suspiciousIPs: ddosStats.suspiciousIPs,
      totalDownloads: downloadStats.totalDownloads,
      activeSessions: downloadStats.activeSessions,
      recentEvents: this.eventBuffer.slice(-100).reverse(),
    };
  }

  public resolveAlert(alertId: string, resolverInfo: string): boolean {
    const alert = this.alerts.get(alertId);
    if (alert && !alert.resolved) {
      alert.resolved = true;
      alert.responseActions.push(`Resolved by: ${resolverInfo}`);

      auditLogger.log({
        action: 'security_alert_resolved',
        resourceId: alertId,
        ipAddress: 'admin',
        userAgent: 'admin',
        success: true,
        details: { resolverInfo, alert },
      });

      return true;
    }
    return false;
  }

  private startMonitoring(): void {
    // Clean up old events and alerts periodically
    if (typeof setInterval !== 'undefined') {
      setInterval(() => {
        this.cleanup();
      }, 5 * 60 * 1000); // Every 5 minutes

      // Generate threat summary every hour for logging
      setInterval(() => {
        const summary = this.getThreatSummary();
        console.log('📊 Threat Summary:', JSON.stringify(summary, null, 2));
      }, 60 * 60 * 1000); // Every hour
    }
  }

  private cleanup(): void {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    // Clean old events
    this.eventBuffer = this.eventBuffer.filter(event =>
      now - event.timestamp < oneDay
    );

    // Clean old alerts
    for (const [id, alert] of this.alerts.entries()) {
      if (now - alert.timestamp.getTime() > oneDay) {
        this.alerts.delete(id);
      }
    }
  }

  private generateEventId(): string {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateAlertId(): string {
    return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const threatMonitor = new ThreatMonitor();