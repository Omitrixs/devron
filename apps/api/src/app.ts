import { Hono } from 'hono';
import { errorHandler } from './middleware/error-handler';
import routes from './routes';

const app = new Hono();

app.onError(errorHandler);

app.notFound((context) => {
  return context.json(
    {
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'The requested resource was not found.',
      },
    },
    404,
  );
});

app.route('/api/v1', routes);

export default app;
