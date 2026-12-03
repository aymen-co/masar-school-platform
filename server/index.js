import { config } from './config.js';
import { openDatabase } from './db/connection.js';
import { seed } from './db/seed.js';
import { createApp } from './app.js';

const db = openDatabase(config.dbPath);
seed(db);

const app = createApp(db);
app.listen(config.port, () => {
  console.log(`Masar API listening on http://localhost:${config.port}/api`);
  console.log('Demo accounts are listed in README.md.');
});
