import { env } from './config/env.js';
import app from './app.js';
import { initPostgresDb } from './shared/database/db.js';

async function startServer() {
  try {
    await initPostgresDb();
    app.listen(env.PORT, () => {
      console.log(`Happy Home Rental API listening on http://localhost:${env.PORT}/api (${env.NODE_ENV})`);
    });
  } catch (err) {
    console.error('Failed to start backend server:', err.message);
    process.exit(1);
  }
}

startServer();
