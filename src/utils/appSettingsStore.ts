"use client";

// Removed supabase import as it's no longer used for settings without authentication
// import { supabase } from "@/integrations/supabase/client";
// import { logClientError } from "@/utils/log"; // Removed logClientError as it depends on user

export type WahaSession = {
  id: string;
  name: string;
  phoneNumber: string;
};

export type AppSettings = {
  allowStockBelowCost: boolean;
  dontSellBelowCost: boolean;
  slipMessage1?: string;
  slipMessage2?: string;
  slipMessage3?: string;
  wahaBaseUrl?: string;
  wahaApiKey?: string;
  wahaSessions: WahaSession[]; // Changed to an array of sessions
};

const STORAGE_KEY = "appSettings";

const defaultSettings: AppSettings = {
  allowStockBelowCost: true,
  dontSellBelowCost: false,
  slipMessage1: "",
  slipMessage2: "",
  slipMessage3: "",
  wahaBaseUrl: "",
  wahaApiKey: "",
  wahaSessions: [], // Default to an empty array of sessions
};

export const getAppSettings = (): AppSettings => {
  // Removed user check and Supabase fetch. Now uses local storage as primary.
  if (typeof window === "undefined") return defaultSettings;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const stored = JSON.parse(raw) as AppSettings;
      // Merge with defaults to ensure all fields exist, especially new ones like wahaSessions
      return { ...defaultSettings, ...stored };
    }
  } catch (err) {
    console.error("getAppSettings: Failed to parse local storage settings:", err);
    // Fallback to default if local storage is corrupted
  }
  return defaultSettings;
};

export const saveAppSettings = (settings: Partial<AppSettings>): void => {
  // Removed user check and Supabase upsert. Now saves to local storage.
  if (typeof window === "undefined") return;
  try {
    const current = getAppSettings();
    const toSave: AppSettings = { ...current, ...settings };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    console.log("saveAppSettings: Successfully saved app settings to local storage.");
  } catch (err) {
    console.error("saveAppSettings: Failed to save app settings to local storage:", err);
    throw err;
  }
};

export const clearAppSettings = (): void => {
  // Removed user check and Supabase delete. Now clears from local storage.
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    console.log("clearAppSettings: Successfully cleared app settings from local storage.");
  } catch (err) {
    console.error("clearAppSettings: Failed to clear app settings from local storage:", err);
    throw err;
  }
};