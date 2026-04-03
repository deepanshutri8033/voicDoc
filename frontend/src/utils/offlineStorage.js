/**
 * Offline Storage Utility using IndexedDB
 * Specifically for storing visits and audio recordings when offline
 */

const DB_NAME = 'VoiceDocOfflineDB';
const DB_VERSION = 1;

/**
 * Open the database
 */
const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Store for visits/forms
      if (!db.objectStoreNames.contains('pending_visits')) {
        db.createObjectStore('pending_visits', { keyPath: 'id', autoIncrement: true });
      }
      
      // Store for audio recordings
      if (!db.objectStoreNames.contains('pending_recordings')) {
        db.createObjectStore('pending_recordings', { keyPath: 'id', autoIncrement: true });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Save data to a store
 */
export const saveOfflineData = async (storeName, data) => {
  try {
    const db = await openDB();
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    
    const record = {
      ...data,
      timestamp: new Date().toISOString(),
      synced: false
    };
    
    return new Promise((resolve, reject) => {
      const request = store.add(record);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error(`Offline storage error (${storeName}):`, error);
    throw error;
  }
};

/**
 * Get all data from a store
 */
export const getOfflineData = async (storeName) => {
  try {
    const db = await openDB();
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error(`Offline retrieval error (${storeName}):`, error);
    return [];
  }
};

/**
 * Delete data from a store
 */
export const deleteOfflineData = async (storeName, id) => {
  try {
    const db = await openDB();
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    
    return new Promise((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error(`Offline deletion error (${storeName}):`, error);
  }
};

/**
 * Helper to store audio blobs
 * Audio blobs must be converted to ArrayBuffer or Base64 for IndexedDB if older browsers are used,
 * but modern ones handle Blobs directly perfectly well.
 */
export const saveOfflineAudio = async (audioBlob, metadata) => {
  return saveOfflineData('pending_recordings', {
    blob: audioBlob,
    ...metadata
  });
};

export default {
  saveOfflineData,
  getOfflineData,
  deleteOfflineData,
  saveOfflineAudio
};
