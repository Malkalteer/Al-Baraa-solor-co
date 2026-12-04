import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { config } from './config.js';
import { sanitize, notFound, errorHandler } from './middleware/index.js';
import { ensureInitialData } from './seed.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin/index.js';

const app = express();
app.set('trust proxy', 1); // behind nginx
app.disable('x-powered-by');

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc: ["'self'"],
        frameSrc: ['https://www.google.com', 'https://maps.google.com'],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: config.cookieSecure ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
if (!config.isProd) app.use(cors({ origin: config.clientOrigin, credentials: true }));
app.use(compression());
app.use(morgan(config.isProd ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
app.use(sanitize);

app.get('/api/health', (_req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }));
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', notFound);

app.use('/uploads', express.static(config.uploadsDir, { maxAge: '30d', immutable: true, index: false }));

// Serve the built React app in production (single process deployment)
if (fs.existsSync(config.clientDist)) {
  app.use(
    express.static(config.clientDist, {
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    })
  );
  app.get(/^\/(?!api|uploads).*/, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(config.clientDist, 'index.html'));
  });
}

app.use(errorHandler);

async function start() {
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
  } catch (err) {
    const msg = String(err?.message || err);
    if (/auth|Authentication/i.test(msg)) {
      console.error('[db] MongoDB rejected the username/password in MONGO_URI (server/.env). Re-run deploy/setup-env.sh or fix the credentials.');
    } else {
      console.error(`[db] Cannot reach MongoDB at ${config.mongoUri.replace(/\/\/[^@/]*@/, '//***@')} - is mongod running? (sudo systemctl status mongod)`);
    }
    throw err;
  }
  console.log('[db] connected');
  await ensureInitialData();
  const server = app.listen(config.port, config.host, () =>
    console.log(`[server] listening on http://${config.host}:${config.port}`)
  );
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[server] Port ${config.port} is already used by another app. Set a free PORT in server/.env (e.g. 5056) and restart.`);
    } else {
      console.error(err);
    }
    process.exit(1);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
