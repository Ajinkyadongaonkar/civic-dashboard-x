import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { readFileSync } from 'fs';

const config = JSON.parse(readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);

async function run() {
  const snap = await getDocs(collection(db, 'citizens'));
  let updated = false;
  for (const d of snap.docs) {
    if (d.data().name && d.data().name.toLowerCase() === 'john doe') {
      await updateDoc(doc(db, 'citizens', d.id), { credits: 500 });
      console.log(`Updated ${d.id} (John Doe) to 500 credits`);
      updated = true;
    }
  }
  if (!updated) {
    console.log("John Doe not found");
  }
}
run();
