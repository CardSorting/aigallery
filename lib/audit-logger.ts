export interface AuditLog {
  timestamp: Date;
  userId?: string;
  action: string;
  resource?: string;
  resourceId?: string;
  ipAddress: string;
  userAgent: string;
  success: boolean;
  details?: Record<string, any>;
}

class AuditLogger {
  private logs: AuditLog[] = [];

  log(entry: Omit<AuditLog, 'timestamp'>) {
    const logEntry: AuditLog = {
      timestamp: new Date(),
      ...entry,
    };

    this.logs.push(logEntry);

    // In production, send to a secure logging service
    if (process.env.NODE_ENV === 'production') {
      // TODO: Implement secure logging to external service
      console.log('AUDIT_LOG:', JSON.stringify(logEntry));
    } else {
      console.log('AUDIT_LOG:', logEntry);
    }

    // Keep only last 1000 logs in memory for development
    if (this.logs.length > 1000) {
      this.logs.shift();
    }
  }

  // Security events that should be logged
  logAuthAttempt(userId: string, success: boolean, ipAddress: string, userAgent: string) {
    this.log({
      userId,
      action: success ? 'auth_success' : 'auth_failure',
      ipAddress,
      userAgent,
      success,
    });

    // Send to threat monitoring if available
    if (typeof require !== 'undefined') {
      try {
        const { threatMonitor } = require('./threat-monitoring');
        threatMonitor.logSecurityEvent({
          type: success ? 'auth_success' : 'auth_failure',
          sourceIP: ipAddress,
          userAgent,
          userId,
        });
      } catch (e) {
        // Threat monitoring not available
      }
    }
  }

  logPasswordChange(userId: string, ipAddress: string, userAgent: string) {
    this.log({
      userId,
      action: 'password_change',
      ipAddress,
      userAgent,
      success: true,
    });
  }

  logAdminAction(userId: string, action: string, resourceId: string, ipAddress: string, userAgent: string) {
    this.log({
      userId,
      action: `admin_${action}`,
      resource: 'admin_panel',
      resourceId,
      ipAddress,
      userAgent,
      success: true,
    });
  }

  logRateLimitViolation(ipAddress: string, userAgent: string, endpoint: string) {
    this.log({
      action: 'rate_limit_exceeded',
      resource: endpoint,
      ipAddress,
      userAgent,
      success: false,
    });
  }

  logSecurityViolation(type: string, details: Record<string, any>, ipAddress: string, userAgent: string) {
    this.log({
      action: `security_violation_${type}`,
      ipAddress,
      userAgent,
      success: false,
      details,
    });
  }

  // Get recent security events for monitoring
  getRecentSecurityEvents(limit: number = 100): AuditLog[] {
    return this.logs
      .filter(log =>
        log.action.includes('auth_failure') ||
        log.action.includes('rate_limit') ||
        log.action.includes('security_violation')
      )
      .slice(-limit);
  }
}

export const auditLogger = new AuditLogger();