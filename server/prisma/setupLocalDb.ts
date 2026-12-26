import { spawn } from 'child_process';
import path from 'path';
import dotenv from 'dotenv';
import { startEmbeddedPg, stopEmbeddedPg } from '../src/db/embeddedPg';

const serverDir = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(serverDir, '.env') });

function runPrismaPush(prismaCli: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [prismaCli, 'db', 'push', '--skip-generate'],
      {
        cwd: serverDir,
        stdio: 'inherit',
        env: process.env,
      }
    );
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Prisma db push exited with code ${code}`));
    });
    child.on('error', reject);
  });
}

async function main() {
  await startEmbeddedPg({
    dataDir: path.join(serverDir, 'prisma/pgdata'),
  });
  try {
    const prismaCli = path.join(serverDir, 'node_modules/prisma/build/index.js');
    await runPrismaPush(prismaCli);
    console.log('PostgreSQL schema pushed successfully.');
  } finally {
    await stopEmbeddedPg();
  }
}

main().catch((err) => {
  console.error('Database setup failed:', err);
  process.exit(1);
});
