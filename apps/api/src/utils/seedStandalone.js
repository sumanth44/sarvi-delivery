const connectDb = require('../config/db');
const seedDatabase = require('./seed');

(async function run() {
  try {
    await connectDb();
    await seedDatabase();
    console.log('Database seeded successfully.');
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();
