import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import { config } from './config';
import { createSocketServer } from './socket';

const app = express();
const httpServer = createServer(app);

app.use(cors({ origin: config.clientUrl }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

createSocketServer(httpServer);

httpServer.listen(config.port, () => {
  console.log(`[Server] Running on http://localhost:${config.port}`);
  console.log(`[Server] Client URL: ${config.clientUrl}`);
});
