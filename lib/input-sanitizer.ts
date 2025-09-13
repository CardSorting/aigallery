export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return '';

  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential XSS vectors
    .replace(/javascript:/gi, '') // Remove javascript: URLs
    .replace(/on\w+=/gi, '') // Remove event handlers
    .replace(/data:/gi, '') // Remove data URLs
    .slice(0, 1000); // Limit input length
}

export function sanitizeHtml(html: string): string {
  if (typeof html !== 'string') return '';

  // Basic HTML sanitization - in production, use a library like DOMPurify
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
    .replace(/<embed\b[^<]*>/gi, '')
    .replace(/<link\b[^<]*>/gi, '')
    .replace(/<meta\b[^<]*>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
}

export function validateAndSanitizeModelInput(data: any) {
  const sanitized: any = {};

  if (data.name) {
    sanitized.name = sanitizeInput(data.name).slice(0, 100);
  }

  if (data.description) {
    sanitized.description = sanitizeInput(data.description).slice(0, 2000);
  }

  if (data.category) {
    sanitized.category = sanitizeInput(data.category).slice(0, 50);
  }

  if (data.tags && Array.isArray(data.tags)) {
    sanitized.tags = data.tags.map((tag: any) => sanitizeInput(String(tag)).slice(0, 30)).slice(0, 10);
  }

  if (data.version) {
    sanitized.version = sanitizeInput(data.version).slice(0, 20);
  }

  return sanitized;
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
}

export function validateUsername(username: string): boolean {
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  return usernameRegex.test(username);
}