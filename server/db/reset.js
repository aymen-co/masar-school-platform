// Drops the local database file and rebuilds it with the demo school.
// Usage: npm run seed

import fs from 'node:fs';
import { config } from '../config.js';
import { openDatabase } from './connection.js';
import { seed } from './seed.js';

if (config.dbPath !== ':memory:') {
  for (const suffix of ['', '-wal', '-shm']) {
    const file = config.dbPath + suffix;
    if (fs.existsSync(file)) fs.rmSync(file);
  }
}

const db = openDatabase(config.dbPath);
const result = seed(db);
db.close();
console.log(`Database ready at ${config.dbPath} (demo data ${result.seeded ? 'inserted' : 'already present'}).`);
