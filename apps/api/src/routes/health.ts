import { Hono } from 'hono';

const health = new Hono();

health.get('/', (context) => {
  return context.json({
    success: true,
    data: {
      service: 'devron-api',
      status: 'ok',
    },
  });
});

export default health;
