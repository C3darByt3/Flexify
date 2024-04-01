//File to initialize supabase client and create a context for the client
import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage"; //react native async storage
import { createClient } from "@supabase/supabase-js";
import * as aesjs from "aes-js"; //handles encryption and decryption
import * as SecureStore from "expo-secure-store"; //expo secure store
import "react-native-get-random-values"; //polyfill for web crypto
//require("dotenv").config();

const SUPABASE_URL = "https://bfmepxgfynxrckxiihtj.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJmbWVweGdmeW54cmNreGlpaHRqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDY2NDI5NTQsImV4cCI6MjAyMjIxODk1NH0.AhlUrqcxQ4CSG6mLInCMCIstaIK4Q0mxQ-zQsc7vOJ0";

// Ensure that SUPABASE_URL and SUPABASE_KEY are defined
if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error("Supabase URL or Supabase Key is not defined.");
}

// As Expo's SecureStore does not support values larger than 2048
// bytes, an AES-256 key is generated and stored in SecureStore, while
// it is used to encrypt/decrypt values stored in AsyncStorage.
class LargeSecureStore {
  private async _encrypt(key: string, value: string) {
    const encryptionKey = crypto.getRandomValues(new Uint8Array(256 / 8));

    const cipher = new aesjs.ModeOfOperation.ctr(
      encryptionKey,
      new aesjs.Counter(1)
    );
    const encryptedBytes = cipher.encrypt(aesjs.utils.utf8.toBytes(value));

    await SecureStore.setItemAsync(
      key,
      aesjs.utils.hex.fromBytes(encryptionKey)
    );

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

//Creating single supabase client to be used in app
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: new LargeSecureStore(),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export default supabaseClient;
