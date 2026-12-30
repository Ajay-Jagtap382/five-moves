// The address of the Firebase project that keeps progress in sync. These values are not secret:
// they only say which project it is. What protects a player's record is cloud/firestore.rules.
// While this is null, the game works without signing in and saves on the device only.
export interface CloudConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
}

export const cloudConfig: CloudConfig | null = null;
