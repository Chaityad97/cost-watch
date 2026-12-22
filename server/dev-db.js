const { MongoMemoryServer } = require('mongodb-memory-server');

let db;

async function start() {
  db = await MongoMemoryServer.create({ instance: { port: 27017 } });
  console.log('Dev MongoDB running at', db.getUri());
}

async function stop() {
  if (db) {
    await db.stop();
    console.log('Dev MongoDB stopped');
  }
}

process.once('SIGINT', () => {
  stop().catch((error) => {
    console.error('Failed to stop dev MongoDB:', error);
    process.exitCode = 1;
  });
});

process.once('SIGTERM', () => {
  stop().catch((error) => {
    console.error('Failed to stop dev MongoDB:', error);
    process.exitCode = 1;
  });
});

start().catch((error) => {
  console.error('Failed to start dev MongoDB:', error);
  process.exitCode = 1;
});
