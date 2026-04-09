const app = require('./app');
const connectDb = require('./config/db');
const env = require('./config/env');
const seedDatabase = require('./utils/seed');

(async function startServer() {
  try {
    await connectDb();
    await seedDatabase();
    app.listen(env.port, () => {
      console.log(`API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
})();
