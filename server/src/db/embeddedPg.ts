import fs from 'fs';
import path from 'path';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { env } from '../config/env';
import { logger } from '../utils/logger';

let socketServer: PGLiteSocketServer | null = null;
let pgInstance: PGlite | null = null;

/**
 * Starts an in-process PostgreSQL wire-protocol TCP server backed by PGlite.
 * Allows standard Prisma PostgreSQL (`provider = "postgresql"`) to run locally
 * with zero external PostgreSQL installation while keeping production parity.
 */
export async function startEmbeddedPg(options?: {
  port?: number;
  dataDir?: string;
  inMemory?: boolean;
}): Promise<PGLiteSocketServer> {
  if (socketServer) return socketServer;

  const port = options?.port ?? env.embeddedPgPort;
  const dataDir = options?.inMemory
    ? undefined
    : options?.dataDir ?? path.resolve(__dirname, '../../prisma/pgdata');

  if (dataDir && !fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  pgInstance = new PGlite(dataDir);
  await pgInstance.waitReady;

  socketServer = new PGLiteSocketServer({
    db: pgInstance,
    port,
    host: '127.0.0.1',
    maxConnections: 50,
  });

  await socketServer.start();
  logger.info(
    `Embedded PostgreSQL (PGlite) listening on 127.0.0.1:${port}${
      dataDir ? ` (data: ${dataDir})` : ' (in-memory)'
    }`
  );
  return socketServer;
}

export async function stopEmbeddedPg(): Promise<void> {
  if (socketServer) {
    await socketServer.stop();
    socketServer = null;
  }
  if (pgInstance) {
    await pgInstance.close();
    pgInstance = null;
  }
}

export function getEmbeddedPgInstance(): PGlite | null {
  return pgInstance;
}
