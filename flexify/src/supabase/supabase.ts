//File to initialize supabase client and create a context for the client
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage"; //react native async storage
import { createClient } from "@supabase/supabase-js";
import * as aesjs from "aes-js"; //handles encryption and decryption
import * as SecureStore from "expo-secure-store"; //expo secure store
import "react-native-get-random-values"; //polyfill for web crypto

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// Ensure that EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY are defined
if (!supabaseUrl || !supabaseKey) {
  throw new Error("EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_KEY is not defined.");
}

// As Expo's SecureStore does not support values larger than 2048
// bytes, an AES-256 key is generated and stored in SecureStore, while
// it is used to encrypt/decrypt values stored in AsyncStorage.
class LargeSecureStore {
  private async _encrypt(key: string, value: string) {
    const encryptionKey = crypto.getRandomValues(new Uint8Array(256 / 8));

    const cipher = new aesjs.ModeOfOperation.ctr(encryptionKey, new aesjs.Counter(1));
    const encryptedBytes = cipher.encrypt(aesjs.utils.utf8.toBytes(value));

    await SecureStore.setItemAsync(key, aesjs.utils.hex.fromBytes(encryptionKey));

    return aesjs.utils.hex.fromBytes(encryptedBytes);
  }

  private async _decrypt(key: string, value: string) {
    const encryptionKeyHex = await SecureStore.getItemAsync(key);
    if (!encryptionKeyHex) {
      return encryptionKeyHex;
    }

    const cipher = new aesjs.ModeOfOperation.ctr(
      aesjs.utils.hex.toBytes(encryptionKeyHex),
      new aesjs.Counter(1)
    );
    const decryptedBytes = cipher.decrypt(aesjs.utils.hex.toBytes(value));

    return aesjs.utils.utf8.fromBytes(decryptedBytes);
  }

  async getItem(key: string) {
    const encrypted = await AsyncStorage.getItem(key);
    if (!encrypted) {
      return encrypted;
    }

    return await this._decrypt(key, encrypted);
  }

  async removeItem(key: string) {
    await AsyncStorage.removeItem(key);
    await SecureStore.deleteItemAsync(key);
  }

  async setItem(key: string, value: string) {
    const encrypted = await this._encrypt(key, value);

    await AsyncStorage.setItem(key, encrypted);
  }
}

const isServer = Platform.OS === "web" && typeof window === "undefined";

const webStorage = {
  getItem: async (key: string) => {
    if (isServer) return null;
    return window.localStorage.getItem(key);
  },
  setItem: async (key: string, value: string) => {
    if (isServer) return;
    window.localStorage.setItem(key, value);
  },
  removeItem: async (key: string) => {
    if (isServer) return;
    window.localStorage.removeItem(key);
  },
};

//Creating single supabase client to be used in app
const supabaseClient = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: Platform.OS === "web" ? webStorage : new LargeSecureStore(),
    autoRefreshToken: !isServer,
    persistSession: !isServer,
    detectSessionInUrl: false,
  },
});

/**
 * A separate client whose session lives only in memory.
 *
 * Password reset uses it because checking a reset code signs the user in. Doing
 * that here keeps the app's own client, and so AuthProvider, signed out until
 * the new password is saved. Closing the app forgets the session.
 */
export const createMemoryOnlyClient = () =>
  createClient(supabaseUrl, supabaseKey, {
    auth: {
      storageKey: "flexify-password-reset",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

export default supabaseClient;
