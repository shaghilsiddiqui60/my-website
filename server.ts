import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { initDatabase } from './server/db.ts';
import { adminRouter } from './server/routes/admin.ts';
import { checkoutRouter } from './server/routes/checkout.ts';
import { customerRouter } from './server/routes/customer.ts';
import { publicRouter } from './server/routes/public.ts';

initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const uploadsDir = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// API routes
app.use('/api', publicRouter);
app.use('/api', customerRouter);
app.use('/api', checkoutRouter);
app.use('/api/admin', adminRouter);

// API 404 handler
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NAHID FASHION DESIGNER server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
