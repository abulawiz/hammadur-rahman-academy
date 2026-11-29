import express from 'express';
import { initDatabase } from './db.js';
import { inquiriesRouter } from './routes/inquiries.js';

export const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

initDatabase();

const healthCheck = (_req: express.Request, res: express.Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ status: 'ok' });
};

app.get(['/health', '/api/health', '/api'], healthCheck);

app.use('/api/inquiries', (req, res, next) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'This endpoint only accepts inquiry submissions.' });
  }

  next();
}, inquiriesRouter);

app.use((_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(404).json({ error: 'The requested school service was not found.' });
});

export default app;
