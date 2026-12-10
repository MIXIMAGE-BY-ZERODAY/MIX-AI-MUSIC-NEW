import express from 'express';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { handleApiRequest } from './services/apiHandler';

const root = path.dirname(fileURLToPath(import.meta.url));
const secretFile = process.env.DEEPSEEK_ENV_FILE
  || path.join(process.env.LOCALAPPDATA || root, 'MIX-AI-Song', 'deepseek.env');
dotenv.config({ path: secretFile });

const PORT = Number(process.env.PORT || 3000);
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));

app.use(async (req, res, next) => {
  if (!req.path.startsWith('/api/')) return next();

  try {
    const headers = new Headers();
    if (req.headers.cookie) headers.set('cookie', req.headers.cookie);
    if (req.is('application/json')) headers.set('content-type', 'application/json');

    const method = req.method.toUpperCase();
    const body = method === 'GET' || method === 'HEAD' ? undefined : JSON.stringify(req.body ?? {});
    const apiRequest = new Request(new URL(req.originalUrl, 'http://127.0.0.1:' + PORT), {
      method,
      headers,
      ...(body ? { body } : {}),
    });
    const apiResponse = await handleApiRequest(apiRequest);
    apiResponse.headers.forEach((value, name) => res.setHeader(name, value));
    const responseBody = Buffer.from(await apiResponse.arrayBuffer());
    return res.status(apiResponse.status).send(responseBody);
  } catch (error) {
    console.error('Local API handler failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return res.status(500).json({ error: 'Could not complete request.' });
  }
});

const production = process.argv.includes('--production');
if (production) {
  const dist = path.join(root, 'dist');
  app.use(express.static(dist));
  app.use((_req, res) => res.sendFile(path.join(dist, 'index.html')));
} else {
  const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
}

app.listen(PORT, '127.0.0.1', () => {
  console.log('MIX AI Song server listening on http://localhost:' + PORT);
});