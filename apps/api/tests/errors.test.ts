import { describe, it, expect, vi } from 'vitest';
import { AppError, badRequest, notFound, internalError, handleError } from '../src/utils/errors.js';

function createMockReply() {
  return {
    status: vi.fn().mockReturnThis(),
    send: vi.fn().mockReturnThis(),
  } as any;
}

describe('AppError', () => {
  it('creates error with correct status and code', () => {
    const err = new AppError(404, 'NOT_FOUND', 'Resource not found');
    expect(err.statusCode).toBe(404);
    expect(err.code).toBe('NOT_FOUND');
    expect(err.message).toBe('Resource not found');
    expect(err.name).toBe('AppError');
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

  it('creates internalError', () => {
    const err = internalError();
    expect(err.statusCode).toBe(500);
    expect(err.code).toBe('INTERNAL_ERROR');
    expect(err.message).toBe('Internal server error');
  });

  it('creates internalError with custom message', () => {
    const err = internalError('Custom error');
    expect(err.message).toBe('Custom error');
  });
});

describe('handleError', () => {
  it('handles AppError with details', () => {
    const reply = createMockReply();
    const err = badRequest('Validation failed', { field: ['Error'] });

    handleError(reply, err);

    expect(reply.status).toHaveBeenCalledWith(400);
    expect(reply.send).toHaveBeenCalledWith({
      error: {
        code: 'BAD_REQUEST',
        message: 'Validation failed',
        details: { field: ['Error'] },
      },
    });
  });

  it('handles AppError without details', () => {
    const reply = createMockReply();
    const err = notFound('Note');

    handleError(reply, err);

    expect(reply.status).toHaveBeenCalledWith(404);
    expect(reply.send).toHaveBeenCalledWith({
      error: {
        code: 'NOT_FOUND',
        message: 'Note not found',
        details: undefined,
      },
    });
  });

  it('handles SyntaxError', () => {
    const reply = createMockReply();
    const err = new SyntaxError('Unexpected token');

    handleError(reply, err);

    expect(reply.status).toHaveBeenCalledWith(400);
    expect(reply.send).toHaveBeenCalledWith({
      error: {
        code: 'BAD_REQUEST',
        message: 'Invalid JSON in request body',
      },
    });
  });

  it('handles unknown errors', () => {
    const reply = createMockReply();
    const err = new Error('Something went wrong');

    handleError(reply, err);

    expect(reply.status).toHaveBeenCalledWith(500);
    expect(reply.send).toHaveBeenCalledWith({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error',
      },
    });
  });
});
