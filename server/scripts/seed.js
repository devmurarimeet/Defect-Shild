import { seedDemoData } from '../seed/seedDemoData.js';

export { seedDemoData };

const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isDirectRun) {
  seedDemoData().catch((err) => {
    console.error('[Seed] Failed:', err);
    process.exit(1);
  });
}
