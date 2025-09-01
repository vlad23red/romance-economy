// src/data/actions.ts

// (A) Тип ключей — он ДОЛЖЕН экспортироваться:
export type ActionKey =
  | "kiss_soft"
  | "kiss_long"
  | "hug"
  | "hand_hold"
  | "cuddle"
  | "compliment"
  | "cheek_boops"
  | "forehead_kiss";

// (B) Тип одного действия
export type ActionDef = { key: ActionKey; title: string; price: number };

// (C) Каталог действий — МАССИВ (в Economy.tsx есть ACTIONS.map(...))
export const ACTIONS: ActionDef[] = [
  { key: "kiss_soft",     title: "Поцелуй (лёгкий)",   price: 3 },
  { key: "kiss_long",     title: "Поцелуй (долгий)",   price: 6 },
  { key: "hug",           title: "Объятие",            price: 4 },
  { key: "hand_hold",     title: "Держаться за руки",  price: 2 },
  { key: "cuddle",        title: "Уютные обнимашки",   price: 5 },
  { key: "compliment",    title: "Комплимент",         price: 1 },
  { key: "cheek_boops",   title: "Тычки носиком",      price: 2 },
  { key: "forehead_kiss", title: "Поцелуй в лобик",    price: 3 },
];

// (D) Удобный словарь по ключу
export const ACTION_BY_KEY: Record<ActionKey, ActionDef> =
  Object.fromEntries(ACTIONS.map(a => [a.key, a])) as Record<ActionKey, ActionDef>;
