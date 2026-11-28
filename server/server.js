import env from './config/env.js';
import { connectDatabase } from './config/db.js';
import app from './app.js';
import { seedDemoData } from './scripts/seed.js';

async function bootstrap() {
  await connectDatabase();
  if (env.NODE_ENV !== 'production' && process.env.AUTO_SEED_DEMO === 'true') {
    await seedDemoData({ manageConnection: false });
  }
  app.listen(env.PORT, () => {
    console.log(`[Server] Defect Shield API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });
}

bootstrap().catch((err) => {
  console.error('[Server] Failed to start:', err);
  process.exit(1);
});
