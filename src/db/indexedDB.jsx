const DB_NAME = 'StudyFocus';
const DB_VERSION = 1;

export async function db() {
  let db;
  await new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };
    request.onupgradeneeded = (e) => {
      const database = e.target.result;
      if (!database.objectStoreNames.contains('cards')) {
        database.createObjectStore('cards', { keyPath: 'id' });
      }
      if (!database.objectStoreNames.contains('stats')) {
        const store = database.createObjectStore('stats', { keyPath: 'key' });
        store.add({ key: 'reviewedToday', value: 0 });
        store.add({ key: 'totalMins', value: 0 });
        store.add({ key: 'timerMins', value: 25 });
        store.add({ key: 'quizCount', value: 5 });
      }
    };
  });
  return db;
}

export async function getCards() {
  const database = await db();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('cards', 'readonly');
    const store = transaction.objectStore('cards');
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result.sort((a, b) => b.createdAt - a.createdAt));
    request.onerror = () => reject(request.error);
  });
}

export async function addCards(cards) {
  const database = await db();
  const transaction = database.transaction('cards', 'readwrite');
  const store = transaction.objectStore('cards');
  cards.forEach(card => store.put(card));
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function deleteCard(id) {
  const database = await db();
  const transaction = database.transaction('cards', 'readwrite');
  transaction.objectStore('cards').delete(id);
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function clearCards() {
  const database = await db();
  const transaction = database.transaction('cards', 'readwrite');
  transaction.objectStore('cards').clear();
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function getStats() {
  const database = await db();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('stats', 'readonly');
    const store = transaction.objectStore('stats');
    let stats = { reviewedToday: 0, totalMins: 0, timerMins: 25, quizCount: 5 };
    transaction.objectStore('stats').getAll().onsuccess = (e) => {
      e.target.result.forEach(item => {
        stats[item.key] = item.value;
      });
      resolve(stats);
    };
  });
}

export async function updateStats(key, value) {
  const database = await db();
  const transaction = database.transaction('stats', 'readwrite');
  const store = transaction.objectStore('stats');
  store.put({ key, value });
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}
