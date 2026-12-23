// Standalone seed runner for Termux: `node scripts/seed.mjs` (uses tsx under dev or compiled module)
import { execSync } from 'node:child_process';
import fs from 'node:fs';

if (fs.existsSync('dist-server/server.mjs')) {
  console.log('Database initializes and seeds automatically on server start.');
} else {
  execSync('npx tsx -e "import { getDb } from \'./server/db.js\'; getDb().then(() => console.log(\'Seeded dev.db successfully.\'))"', {
    stdio: 'inherit',
  });
}
