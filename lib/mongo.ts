import { MongoClient, Db, Collection } from "mongodb";
import type { UserDocument, VaultItem } from "@/types";

const uri = process.env.MONGODB_URI || "";
const dbName = process.env.MONGODB_DB || "password_vault";

if (!uri) {
  throw new Error("MONGODB_URI is not set");
}

let client: MongoClient | null = null;
let clientPromise: Promise<MongoClient> | null = null;

export async function getDb(): Promise<Db> {
  if (!clientPromise) {
    client = new MongoClient(uri);
    clientPromise = client.connect();
  }
  const connected = await clientPromise;
  return connected.db(dbName);
}

export async function usersCollection(): Promise<Collection<UserDocument>> {
  const db = await getDb();
  return db.collection<UserDocument>("users");
}

export async function vaultCollection(): Promise<Collection<VaultItem>> {
  const db = await getDb();
  return db.collection<VaultItem>("vault_items");
}

