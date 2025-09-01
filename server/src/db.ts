import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const dbDir = path.join(__dirname, "..", "data");
const dbPath = path.join(dbDir, "app.db");
fs.mkdirSync(dbDir, { recursive: true });

export const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  login TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('syusik','nedomuzh'))
);

CREATE TABLE IF NOT EXISTS actions (
  action TEXT PRIMARY KEY,
  title  TEXT NOT NULL,
  price  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS ledger (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  action TEXT NOT NULL,
  points INTEGER NOT NULL,
  ts INTEGER NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(action) REFERENCES actions(action) ON DELETE RESTRICT
);
`);

const countActions = db.prepare(`SELECT COUNT(*) as c FROM actions`).get() as { c: number };
if (countActions.c === 0) {
  const insert = db.prepare(`INSERT INTO actions(action,title,price) VALUES (?,?,?)`);
  const actions = [
    ["kiss_soft", "Поцелуй (лёгкий)", 3],
    ["kiss_long", "Поцелуй (долгий)", 6],
    ["hug", "Объятие", 4],
    ["hand_hold", "Держаться за руки", 2],
    ["cuddle", "Уютные обнимашки", 5],
    ["compliment", "Комплимент", 1],
    ["cheek_boops", "Тычки носиком", 2],
    ["forehead_kiss", "Поцелуй в лобик", 3]
  ] as const;
  const tx = db.transaction(() => actions.forEach(a => insert.run(a[0], a[1], a[2])));
  tx();
}
