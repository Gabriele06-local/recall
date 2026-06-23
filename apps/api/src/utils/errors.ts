import { FastifyReply } from 'fastify';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function notFound(resource: string = 'Resource'): AppError {
  return new AppError(404, 'NOT_FOUND', `${resource} not found`);
}

export function badRequest(message: string, details?: Record<string, string[]>): AppError {
  return new AppError(400, 'BAD_REQUEST', message, details);
}

export function internalError(message: string = 'Internal server error'): AppError {
  return new AppError(500, 'INTERNAL_ERROR', message);
}

export function handleError(reply: FastifyReply, error: unknown): void {
  if (error instanceof AppError) {
    reply.status(error.statusCode).send({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    });
    return;
  }

  if (error instanceof SyntaxError) {
    reply.status(400).send({
      error: {
        code: 'BAD_REQUEST',
        message: 'Invalid JSON in request body',
      },
    });
    return;
  }

  reply.status(500).send({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
    },
  });
}
