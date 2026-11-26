const migrate = require('./migrate');
const seed = require('./seed');

async function setup() {
  console.log('🚀 Running Full UniLearn Database Setup (Migrate + Seed)...');
  try {
    // Note: migrate and seed handle their own exit when run directly, but when required we can call their logic
    const { execSync } = require('child_process');
    console.log('Step 1: Migrating Schema...');
    execSync('node src/database/migrate.js', { stdio: 'inherit' });
    console.log('Step 2: Seeding Initial Academic Data...');
    execSync('node src/database/seed.js', { stdio: 'inherit' });
    console.log('🌟 UniLearn Database Setup Completed Perfectly!');
  } catch (error) {
    console.error('Setup failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  setup();
}

module.exports = setup;
