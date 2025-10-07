export type UserDocument = {
  _id: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
};

export type VaultItem = {
  _id?: string;
  ownerId: string;
  // Entire payload is encrypted JSON string (base64) with title, username, password, url, notes
  ciphertextB64: string;
  ivB64: string;
  saltB64: string; // per-item salt for deriving content key (from session key)
  createdAt: Date;
  updatedAt: Date;
};

export type DecryptedVaultItem = {
  title: string;
  username: string;
  password: string;
  url?: string;
  notes?: string;
  tags?: string[];
};

