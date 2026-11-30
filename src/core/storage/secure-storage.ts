import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

/**
 * Session storage. Phone: SecureStore (encrypted). Web (browser tests only): SecureStore does
 * not exist there, so localStorage is used — fine for development, not for real secrets.
 */
const web = Platform.OS === "web";

const local = {
  get(key: string): string | null {
    try {
      return typeof localStorage === "undefined" ? null : localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // storage full or blocked (private window): the session lasts until the tab is closed
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(key);
    } catch {
      // nothing to remove
    }
  },
};

export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    if (web) return local.get(key);
    return SecureStore.getItemAsync(key);
  },

  async setItem(key: string, value: string): Promise<void> {
    if (web) return local.set(key, value);
    await SecureStore.setItemAsync(key, value);
  },

  async deleteItem(key: string): Promise<void> {
    if (web) return local.remove(key);
    await SecureStore.deleteItemAsync(key);
  },
};
