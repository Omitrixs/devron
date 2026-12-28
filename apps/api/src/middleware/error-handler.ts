import type { ErrorHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';

export const errorHandler: ErrorHandler = (error, context) => {
  if (error instanceof HTTPException) {
    return context.json(
      {
        success: false,
        error: {
          code: 'HTTP_EXCEPTION',
          message: error.message,
        },
      },
      error.status,
    );
  }

  console.error('Unhandled API error:', error);

  return context.json(
    {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred.',
      },
    },
    500,
  );
};
