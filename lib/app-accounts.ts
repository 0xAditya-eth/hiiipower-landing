import { MongoClient, type Db } from "mongodb";

/**
 * Read-only checks against the app's own database, so the site doesn't sell
 * a handle someone already has, or a claim to an email that already has an
 * account.
 *
 * Turned on by APP_USERS_COLLECTION (the app's users collection, usually
 * "users"). APP_MONGODB_URI and APP_MONGODB_DB default to the site's
 * MONGODB_URI and MONGODB_DB when the app and site share a cluster.
 * APP_USERNAME_FIELD defaults to "username" and APP_EMAIL_FIELD to "email".
 */

let client: MongoClient | null = null;
let clientUri: string | null = null;

export function appDbConfigured(): boolean {
  return Boolean(
    process.env.APP_USERS_COLLECTION &&
      (process.env.APP_MONGODB_URI || process.env.MONGODB_URI)
  );
}

async function appDb(): Promise<Db> {
  const uri = process.env.APP_MONGODB_URI || process.env.MONGODB_URI || "";
  if (!client || clientUri !== uri) {
    const next = new MongoClient(uri);
    await next.connect();
    client = next;
    clientUri = uri;
  }
  return client.db(process.env.APP_MONGODB_DB || process.env.MONGODB_DB || undefined);
}

async function users() {
  const db = await appDb();
  return db.collection(process.env.APP_USERS_COLLECTION || "users");
}

/** Case-insensitive match, same as claims ("Adi" and "adi" are one handle). */
const caseInsensitive = { locale: "en", strength: 2 } as const;

/**
 * True when an app account already uses this handle, false when none does,
 * null when the app database isn't set up or the check failed.
 */
export async function appHandleTaken(handle: string): Promise<boolean | null> {
  if (!appDbConfigured()) return null;
  try {
    const field = process.env.APP_USERNAME_FIELD || "username";
    const col = await users();
    const doc = await col.findOne(
      { [field]: handle },
      { collation: caseInsensitive, projection: { _id: 1 } }
    );
    return Boolean(doc);
  } catch (err) {
    console.error("App handle check failed:", err);
    return null;
  }
}

/** True when an app account already uses this email; null when unknown. */
export async function appEmailHasAccount(email: string): Promise<boolean | null> {
  if (!appDbConfigured()) return null;
  try {
    const field = process.env.APP_EMAIL_FIELD || "email";
    const col = await users();
    const doc = await col.findOne(
      { [field]: email },
      { collation: caseInsensitive, projection: { _id: 1 } }
    );
    return Boolean(doc);
  } catch (err) {
    console.error("App email check failed:", err);
    return null;
  }
}
