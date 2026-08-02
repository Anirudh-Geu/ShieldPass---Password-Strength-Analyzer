import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import initSqlJs, { Database } from "sql.js";

const DATA_DIR = join(process.cwd(), "data");
const DB_PATH = join(DATA_DIR, "shieldpass.db");

let dbInstance: Database | null = null;
let initPromise: Promise<Database> | null = null;

async function createDatabase(): Promise<Database> {
  const SQL = await initSqlJs({
    locateFile: (file: string) =>
      join(process.cwd(), "node_modules", "sql.js", "dist", file),
  });

  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }

  let db: Database;
  if (existsSync(DB_PATH)) {
    const buffer = readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  const schema = readFileSync(join(process.cwd(), "src/lib/db/schema.sql"), "utf-8");
  db.run(schema);
  persistDatabase(db);

  return db;
}

function persistDatabase(db: Database): void {
  const data = db.export();
  writeFileSync(DB_PATH, Buffer.from(data));
}

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;
  if (!initPromise) {
    initPromise = createDatabase().then((db) => {
      dbInstance = db;
      return db;
    });
  }
  return initPromise;
}

export function saveDb(db: Database): void {
  persistDatabase(db);
}

export async function getAllPasswordHashes(): Promise<string[]> {
  const db = await getDb();
  const result = db.exec("SELECT hash FROM passwords");
  if (!result.length) return [];
  return result[0].values.map((row) => row[0] as string);
}

export async function insertPasswordHash(hash: string): Promise<number> {
  const db = await getDb();
  db.run("INSERT INTO passwords (hash) VALUES (?)", [hash]);
  saveDb(db);

  const result = db.exec("SELECT last_insert_rowid()");
  return result[0].values[0][0] as number;
}

export async function hashExists(hash: string): Promise<boolean> {
  const db = await getDb();
  const stmt = db.prepare("SELECT 1 FROM passwords WHERE hash = ? LIMIT 1");
  stmt.bind([hash]);
  const exists = stmt.step();
  stmt.free();
  return exists;
}

export async function getPasswordHistory(): Promise<
  { id: number; createdAt: string }[]
> {
  const db = await getDb();
  const result = db.exec(
    "SELECT id, created_at FROM passwords ORDER BY created_at DESC"
  );
  if (!result.length) return [];
  return result[0].values.map((row) => ({
    id: row[0] as number,
    createdAt: row[1] as string,
  }));
}

export async function isPasswordReused(password: string): Promise<boolean> {
  const { comparePassword } = await import("@/lib/crypto/hash");
  const hashes = await getAllPasswordHashes();
  for (const hash of hashes) {
    if (await comparePassword(password, hash)) {
      return true;
    }
  }
  return false;
}

export async function deletePasswordHash(id: number): Promise<boolean> {
  const db = await getDb();
  db.run("DELETE FROM passwords WHERE id = ?", [id]);
  saveDb(db);
  const result = db.exec("SELECT changes()");
  const rowsAffected = result[0]?.values[0][0] as number;
  return rowsAffected > 0;
}

export async function clearPasswordHistory(): Promise<void> {
  const db = await getDb();
  db.run("DELETE FROM passwords");
  saveDb(db);
}
