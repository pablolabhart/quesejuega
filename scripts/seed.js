
const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

let serviceAccount;
const serviceAccountPath = process.argv[2];

if (serviceAccountPath) {
  serviceAccount = require(path.resolve(serviceAccountPath));
} else {
  console.log('No service account path provided, attempting to use environment variables...');
  serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  };
}

if (!serviceAccount.projectId || !serviceAccount.clientEmail || !serviceAccount.privateKey) {
  console.error('Error: Missing Firebase credentials. Provide a JSON file path or set FIREBASE_ environment variables.');
  process.exit(1);
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function seed() {
  const dbPath = path.join(__dirname, '../data/db.json');
  if (!fs.existsSync(dbPath)) {
    console.log('No db.json found. Skipping seed.');
    return;
  }

  const data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  
  console.log('Seeding users...');
  for (const user of data.users) {
    await db.collection('users').doc(user.id).set(user);
    console.log(`User seeded: ${user.name}`);
  }

  console.log('Seeding games...');
  for (const game of data.games) {
    await db.collection('games').doc(game.id).set(game);
    console.log(`Game seeded: ${game.title}`);
  }

  console.log('Done!');
}

seed().catch(console.error);
