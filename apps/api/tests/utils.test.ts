import { describe, it, expect } from 'vitest';
import { AppError, badRequest, notFound } from '../src/utils/errors.js';

describe('AppError', () => {
  it('creates error with correct status and code', () => {
    const err = new AppError(404, 'NOT_FOUND', 'Resource not found');
    expect(err.statusCode).toBe(404);
    expect(err.code).toBe('NOT_FOUND');
    expect(err.message).toBe('Resource not found');
  });

  it('creates notFound error', () => {
    const err = notFound('Note');
    expect(err.statusCode).toBe(404);
    expect(err.code).toBe('NOT_FOUND');
    expect(err.message).toBe('Note not found');
  });

  it('creates badRequest error with details', () => {
    const err = badRequest('Invalid input', { name: ['Name is required'] });
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe('BAD_REQUEST');
    expect(err.details).toEqual({ name: ['Name is required'] });
  });

  it('creates badRequest without details', () => {
    const err = badRequest('Invalid input');
    expect(err.statusCode).toBe(400);
    expect(err.details).toBeUndefined();
  });
});
