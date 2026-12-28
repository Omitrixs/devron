import { Hono } from 'hono';
import { describe, expect, it, vi } from 'vitest';
import app from '../src/app';
import { errorHandler } from '../src/middleware/error-handler';

describe('GET /api/v1/health', () => {
  it('returns a successful health response', async () => {
    const response = await app.request('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');

    await expect(response.json()).resolves.toEqual({
      success: true,
      data: {
        service: 'devron-api',
        status: 'ok',
      },
    });
  });
});

describe('Unknown routes', () => {
  it('returns a structured 404 response', async () => {
    const response = await app.request('/api/v1/unknown');

    expect(response.status).toBe(404);

    await expect(response.json()).resolves.toEqual({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'The requested resource was not found.',
      },
    });
  });
});

describe('Global error handler', () => {
  it('returns a structured 500 response without exposing internal details', async () => {
    const failingApp = new Hono();

    failingApp.onError(errorHandler);

    failingApp.get('/failure', () => {
      throw new Error('Sensitive internal detail');
    });

    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const response = await failingApp.request('/failure');

      expect(response.status).toBe(500);

      await expect(response.json()).resolves.toEqual({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'An unexpected error occurred.',
        },
      });
    } finally {
      consoleError.mockRestore();
    }
  });
});
