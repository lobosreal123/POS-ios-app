import * as SecureStore from "expo-secure-store";

/**
 * Secure storage utility for sensitive data like passwords and API keys
 * Uses iOS Keychain and Android Keystore for encryption
 */

const ADMIN_PASSWORD_KEY = "admin_password";
const CASHIER_PASSWORDS_KEY = "cashier_passwords";

export const secureStorage = {
  // Admin Password Management
  async getAdminPassword(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(ADMIN_PASSWORD_KEY);
    } catch (error) {
      console.error("Error reading admin password from secure storage:", error);
      return null;
    }
  },

  async setAdminPassword(password: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(ADMIN_PASSWORD_KEY, password);
    } catch (error) {
      console.error("Error saving admin password to secure storage:", error);
    }
  },

  async deleteAdminPassword(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(ADMIN_PASSWORD_KEY);
    } catch (error) {
      console.error("Error deleting admin password from secure storage:", error);
    }
  },

  // Cashier Passwords Management (stored as JSON map: { username: password })
  async getCashierPasswords(): Promise<Record<string, string>> {
    try {
      const json = await SecureStore.getItemAsync(CASHIER_PASSWORDS_KEY);
      return json ? JSON.parse(json) : {};
    } catch (error) {
      console.error("Error reading cashier passwords from secure storage:", error);
      return {};
    }
  },

  async setCashierPassword(username: string, password: string): Promise<void> {
    try {
      const passwords = await this.getCashierPasswords();
      passwords[username] = password;
      await SecureStore.setItemAsync(CASHIER_PASSWORDS_KEY, JSON.stringify(passwords));
    } catch (error) {
      console.error("Error saving cashier password to secure storage:", error);
    }
  },

  async deleteCashierPassword(username: string): Promise<void> {
    try {
      const passwords = await this.getCashierPasswords();
      delete passwords[username];
      await SecureStore.setItemAsync(CASHIER_PASSWORDS_KEY, JSON.stringify(passwords));
    } catch (error) {
      console.error("Error deleting cashier password from secure storage:", error);
    }
  },

  async verifyCashierPassword(username: string, password: string): Promise<boolean> {
    try {
      const passwords = await this.getCashierPasswords();
      return passwords[username] === password;
    } catch (error) {
      console.error("Error verifying cashier password:", error);
      return false;
    }
  },
};
