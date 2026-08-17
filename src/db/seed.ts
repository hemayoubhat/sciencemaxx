import { config } from 'dotenv';
config({ path: '.env.local' });

import { db } from './index';
import { boards } from './schema';

async function main() {
  console.log('Seeding initial boards...');
  await db.insert(boards).values([
    { slug: 'sci', name: 'General Science', description: 'Physics, Biology, Chemistry & Math studies' },
    { slug: 'health', name: 'Health & Biohacking', description: 'Nutrition, longevity, sleep & exercise protocols' },
    { slug: 'papers', name: 'Research Papers', description: 'Peer-reviewed studies, preprint breakdowns & meta-analyses' },
  ]).onConflictDoNothing();

  console.log('Boards seeded successfully!');
  process.exit(0);
}

main().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});