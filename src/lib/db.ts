"use client";

import { DayData, createEmptyDayData, HunterProfile, createDefaultProfile } from "./tracker-data";

const DB_NAME = "DailyTrackerDB";
const DB_VERSION = 2;
const STORE_NAME = "daily_records";
const PROFILE_STORE = "hunter_profile";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "date" });
        store.createIndex("date", "date", { unique: true });
      }
      if (!db.objectStoreNames.contains(PROFILE_STORE)) {
        db.createObjectStore(PROFILE_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveDayData(data: DayData): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    data.savedAt = new Date().toISOString();
    store.put(data);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getDayData(date: string): Promise<DayData | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(date);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllDays(): Promise<DayData[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result as DayData[]);
    request.onerror = () => reject(tx.error);
  });
}

export async function deleteDayData(date: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.delete(date);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getOrCreateDayData(date: string): Promise<DayData> {
  const existing = await getDayData(date);
  return existing || createEmptyDayData(date);
}

export async function getProfile(): Promise<HunterProfile> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PROFILE_STORE, "readonly");
    const store = tx.objectStore(PROFILE_STORE);
    const request = store.get("main");
    request.onsuccess = () => {
      if (request.result) {
        resolve(request.result as HunterProfile);
      } else {
        resolve(createDefaultProfile());
      }
    };
    request.onerror = () => reject(request.error);
  });
}

export async function saveProfile(profile: HunterProfile): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PROFILE_STORE, "readwrite");
    const store = tx.objectStore(PROFILE_STORE);
    store.put({ ...profile, id: "main" });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
