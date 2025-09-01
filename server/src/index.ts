import "dotenv/config";
import express from "express";
import cors from "cors";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { db } from "./db";
import { auth, signToken, JWTPayload } from "./auth";



const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET!;
if (!JWT_SECRET) throw new Error("JWT_SECRET is required");

const app = express();
app.use(express.json());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

// ======= Auth =======
const RegisterSchema = z.object({
  login: z.string().min(3).max(40),
  password: z.string().min(4).max(200),
  role: z.enum(["syusik", "nedomuzh"])
});
const LoginSchema = z.object({
  login: z.string().min(3),
  password: z.string().min(4)
});

app.post("/api/register", (req, res) => {
  const parse = RegisterSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "bad_input", details: parse.error.flatten() });
  const { login, password, role } = parse.data;

  // проверяем занятость логина
  const exists = db.prepare(`SELECT id FROM users WHERE login = ?`).get(login);
  if (exists) return res.status(409).json({ error: "login_taken" });

  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare(`INSERT INTO users(login, password_hash, role) VALUES (?,?,?)`).run(login, hash, role);
  const user = { id: Number(info.lastInsertRowid), login, role } as JWTPayload;
  const token = signToken(user, JWT_SECRET);
  res.json({ token, user });
});

app.post("/api/login", (req, res) => {
  const parse = LoginSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "bad_input" });
  const { login, password } = parse.data;

  const row = db.prepare(`SELECT id, login, password_hash, role FROM users WHERE login = ?`).get(login) as
    | { id: number; login: string; password_hash: string; role: "syusik" | "nedomuzh" }
    | undefined;

  if (!row || !bcrypt.compareSync(password, row.password_hash)) return res.status(401).json({ error: "bad_creds" });

  const user = { id: row.id, login: row.login, role: row.role } as JWTPayload;
  const token = signToken(user, JWT_SECRET);
  res.json({ token, user });
});

app.get("/api/me", auth(JWT_SECRET), (req, res) => {
  res.json({ user: (req as any).user });
});

// ======= Actions =======
app.get("/api/actions", (req, res) => {
  const rows = db.prepare(`SELECT action, title, price FROM actions ORDER BY rowid`).all();
  res.json({ actions: rows });
});

// ======= Ledger (только свои записи) =======
app.get("/api/ledger", auth(JWT_SECRET), (req, res) => {
  const user = (req as any).user as JWTPayload;
  const rows = db
    .prepare(`SELECT id, action, points, ts FROM ledger WHERE user_id = ? ORDER BY ts DESC`)
    .all(user.id);
  res.json({ entries: rows });
});

const AddLedgerSchema = z.object({
  action: z.string().min(1)
});

app.post("/api/ledger", auth(JWT_SECRET), (req, res) => {
  const user = (req as any).user as JWTPayload;
  const parse = AddLedgerSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "bad_input" });

  const act = db.prepare(`SELECT action, price FROM actions WHERE action = ?`).get(parse.data.action) as
    | { action: string; price: number }
    | undefined;
  if (!act) return res.status(404).json({ error: "unknown_action" });

  const id = uuidv4();
  const ts = Date.now();
  db.prepare(`INSERT INTO ledger(id, user_id, action, points, ts) VALUES (?,?,?,?,?)`).run(
    id,
    user.id,
    act.action,
    act.price,
    ts
  );
  res.json({ id, action: act.action, points: act.price, ts });
});

app.delete("/api/ledger", auth(JWT_SECRET), (req, res) => {
  const user = (req as any).user as JWTPayload;
  db.prepare(`DELETE FROM ledger WHERE user_id = ?`).run(user.id);
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`API ready on http://localhost:${PORT}`));
