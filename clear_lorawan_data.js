const mongoose = require('mongoose');
const fs = require('fs');
require('dotenv').config();

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/lorawan_data';

async function run() {
  try {
    console.log('Connecting to MongoDB:', uri);
    await mongoose.connect(uri, { /* mongoose v7+ uses built-in defaults */ });
    const db = mongoose.connection.db;

    const collectionName = 'lorawan_data';
    const col = db.collection(collectionName);

    const docs = await col.find({}).toArray();
    const count = docs.length;
    console.log(`Found ${count} documents in collection '${collectionName}'.`);

    if (count === 0) {
      console.log('Nothing to delete. Exiting.');
      await mongoose.disconnect();
      return;
    }

    // Backup
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = `./backup_lorawan_data_${timestamp}.json`;
    fs.writeFileSync(backupPath, JSON.stringify(docs, null, 2));
    console.log(`Backup written to ${backupPath}`);

    // Delete all documents
    const delResult = await col.deleteMany({});
    console.log(`Deleted ${delResult.deletedCount} documents from '${collectionName}'.`);

    await mongoose.disconnect();
    console.log('Operation complete.');
  } catch (err) {
    console.error('Error:', err);
    try { await mongoose.disconnect(); } catch (e) {}
    process.exit(1);
  }
}

run();
