import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "./db";

const router = Router();

// 🔑 секрет для JWT (лучше вынести в .env)
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

// ✅ Регистрация
router.post("/register", async (req, res) => {
  const { login, password, role } = req.body;

  if (!login || !password) {
    return res.status(400).json({ message: "Логин и пароль обязательны" });
  }

  // Проверяем, нет ли уже такого пользователя
  const existing = db.data.users.find((u) => u.login === login);
  if (existing) {
    return res.status(400).json({ message: "Пользователь уже существует" });
  }

  // Хэшируем пароль
  const hashed = await bcrypt.hash(password, 10);

  // Создаём юзера
  const user = {
    id: Date.now().toString(),
    login,
    password: hashed,
    role: role || "user",
  };

  db.data.users.push(user);
  await db.write();

  return res.json({ message: "Регистрация успешна", user: { id: user.id, login, role: user.role } });
});

// ✅ Логин
router.post("/login", async (req, res) => {
  const { login, password } = req.body;

  const user = db.data.users.find((u) => u.login === login);
  if (!user) {
    return res.status(400).json({ message: "Неверный логин или пароль" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ message: "Неверный логин или пароль" });
  }

  // Генерация токена
  const token = jwt.sign({ id: user.id, login: user.login }, JWT_SECRET, { expiresIn: "1h" });

  return res.json({ message: "Успешный вход", token, user: { id: user.id, login: user.login, role: user.role } });
});

// ✅ Проверка токена
router.get("/me", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: "Нет токена" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return res.json({ user: decoded });
  } catch {
    return res.status(401).json({ message: "Неверный токен" });
  }
});

export default router;
