const dbManager = require('../src/database');

console.log('🔄 Running database migrations...');

try {
  // Initialize database (will run migrations)
  dbManager.initialize();
  
  console.log('✅ Migrations completed successfully!');
  process.exit(0);
} catch (error) {
  console.error('❌ Migration failed:', error.message);
  process.exit(1);
}
