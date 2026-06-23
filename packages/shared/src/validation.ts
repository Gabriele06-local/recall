export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string[]>;
}

export function validateCreateNote(data: unknown): ValidationResult {
  const errors: Record<string, string[]> = {};
  if (!data || typeof data !== 'object') {
    errors.body = ['Request body must be an object'];
    return { valid: false, errors };
  }
  const d = data as Record<string, unknown>;
  if (!d.content || typeof d.content !== 'string' || d.content.trim().length === 0) {
    errors.content = ['Content is required and must be a non-empty string'];
  }
  if (d.tags !== undefined) {
    if (!Array.isArray(d.tags)) {
      errors.tags = ['Tags must be an array of strings'];
    } else if (!d.tags.every((t: unknown) => typeof t === 'string')) {
      errors.tags = ['Each tag must be a string'];
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateUpdateNote(data: unknown): ValidationResult {
  const errors: Record<string, string[]> = {};
  if (!data || typeof data !== 'object') {
    errors.body = ['Request body must be an object'];
    return { valid: false, errors };
  }
  const d = data as Record<string, unknown>;
  if (d.content !== undefined && (typeof d.content !== 'string' || d.content.trim().length === 0)) {
    errors.content = ['Content must be a non-empty string'];
  }
  if (d.tags !== undefined) {
    if (!Array.isArray(d.tags)) {
      errors.tags = ['Tags must be an array of strings'];
    } else if (!d.tags.every((t: unknown) => typeof t === 'string')) {
      errors.tags = ['Each tag must be a string'];
    }
  }
  if (!d.content && !d.tags) {
    errors.body = ['At least one field (content or tags) must be provided'];
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateSearchParams(data: unknown): ValidationResult {
  const errors: Record<string, string[]> = {};
  if (!data || typeof data !== 'object') {
    errors.params = ['Query parameters must be an object'];
    return { valid: false, errors };
  }
  const d = data as Record<string, unknown>;
  if (!d.q || typeof d.q !== 'string' || d.q.trim().length === 0) {
    errors.q = ['Search query is required'];
  }
  return { valid: Object.keys(errors).length === 0, errors };
}
