import { useState, useEffect, useCallback } from 'react';

export interface Photo {
  id: string;
  dataUrl: string;
  polaroidUrl: string;
  timestamp: Date;
  caption?: string;
  type?: 'polaroid' | 'booth';
  boothPhotos?: string[]; // raw frames for booth strips
}

const DB_NAME = 'poloro-photos-db';
const STORE_NAME = 'photos';
const DB_VERSION = 2;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
  });
}

async function getAllPhotos(): Promise<Photo[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const photos = request.result.map((p: Photo) => ({
        ...p,
        timestamp: new Date(p.timestamp)
      }));
      // Sort by timestamp descending (newest first)
      photos.sort((a: Photo, b: Photo) => b.timestamp.getTime() - a.timestamp.getTime());
      resolve(photos);
    };
  });
}

async function addPhoto(photo: Photo): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.add({
      ...photo,
      timestamp: photo.timestamp.toISOString()
    });
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

async function deletePhoto(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

async function clearAllPhotos(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

async function updatePhotoInDB(photo: Photo): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put({
      ...photo,
      timestamp: photo.timestamp.toISOString()
    });
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

export function usePhotoStorage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAllPhotos()
      .then(setPhotos)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const savePhoto = useCallback(async (photo: Photo) => {
    try {
      await addPhoto(photo);
      setPhotos(prev => [photo, ...prev]);
    } catch (error) {
      console.error('Failed to save photo:', error);
    }
  }, []);

  const removePhoto = useCallback(async (id: string) => {
    try {
      await deletePhoto(id);
      setPhotos(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error('Failed to delete photo:', error);
    }
  }, []);

  const clearAll = useCallback(async () => {
    try {
      await clearAllPhotos();
      setPhotos([]);
    } catch (error) {
      console.error('Failed to clear photos:', error);
    }
  }, []);

  const updatePhoto = useCallback(async (id: string, updates: Partial<Photo>) => {
    try {
      const existingPhoto = photos.find(p => p.id === id);
      if (!existingPhoto) return;
      
      const updatedPhoto = { ...existingPhoto, ...updates };
      await updatePhotoInDB(updatedPhoto);
      setPhotos(prev => prev.map(p => p.id === id ? updatedPhoto : p));
    } catch (error) {
      console.error('Failed to update photo:', error);
    }
  }, [photos]);

  return { photos, isLoading, savePhoto, removePhoto, clearAll, updatePhoto };
}
