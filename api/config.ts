/** Vercel serverless function: GET /api/config → { sarvamEnabled } */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { isSarvamEnabled, readConfig } from '../server/sarvam.js';

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  res.statusCode = 200;
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({ sarvamEnabled: isSarvamEnabled(readConfig()) }));
}
