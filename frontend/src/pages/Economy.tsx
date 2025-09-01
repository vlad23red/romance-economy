import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

import {
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  LineChart,
  Line,
  BarChart,
  Bar,
  Legend,
} from "recharts";

type Entry = {
  id: string;
  action: string;
  points: number;
  ts: number;
};

type ActionRow = { action: string; title: string; price: number };

export default function Economy(): JSX.Element {
  const { user } = useAuth();
  const navigate = useNavigate();

  // redirect на /auth если не залогинен
  useEffect(() => {
    if (!user) navigate("/auth", { replace: true });
  }, [user, navigate]);

  const [actions, setActions] = useState<ActionRow[]>([]);
  const [ledger, setLedger] = useState<Entry[]>([]);
  const [selected, setSelected] = useState<string>(""); // ключ действия
  const [filter, setFilter] = useState<string>("");     // фильтр по названию

  // загрузка данных
  useEffect(() => {
    api.actions().then((r) => {
      setActions(r.actions);
      if (r.actions.length && !selected) setSelected(r.actions[0].action);
    });
    api.ledgerList().then((r) => setLedger(r.entries));
  }, []);

  const actionMap = useMemo(
    () => Object.fromEntries(actions.map((a) => [a.action, a] as const)) as Record<string, ActionRow>,
    [actions]
  );

  // добавить запись (начислить себе)
  async function add() {
    if (!selected) return;
    const e = await api.ledgerAdd(selected);
    setLedger((prev) => [e, ...prev]);
  }

  // очистить Мои записи
  async function resetMine() {
    await api.ledgerClearMine();
    setLedger([]);
  }

  // агрегаты для графиков
  const countByAction = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of ledger) m.set(e.action, (m.get(e.action) || 0) + 1);
    const rows = [...m.entries()]
      .map(([action, cnt]) => ({ action, count: cnt, title: actionMap[action]?.title ?? action }))
      .sort((a, b) => a.title.localeCompare(b.title));
    // применим текстовый фильтр по названию
    return rows.filter((r) => r.title.toLowerCase().includes(filter.toLowerCase()));
  }, [ledger, actionMap, filter]);

  const cumulativePoints = useMemo(() => {
    // по времени от старых к новым
    const sorted = [...ledger].sort((a, b) => a.ts - b.ts);
    let sum = 0;
    return sorted.map((e) => {
      sum += e.points;
      const d = new Date(e.ts);
      const label = `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
      return { ts: e.ts, label, total: sum };
    });
  }, [ledger]);

  const totalPoints = useMemo(() => ledger.reduce((s, e) => s + e.points, 0), [ledger]);

  return (
    <div className="mx-auto max-w-6xl p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Экономическая часть</h1>
        <div className="text-sm text-muted-foreground">
          Пользователь: <span className="font-medium">{user?.login}</span> • Баланс:{" "}
          <span className="font-semibold">{totalPoints}</span>
        </div>
      </header>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Панель начисления */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Начислить себе</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="action">Действие</Label>
              <select
                id="action"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="w-full rounded-md border px-3 py-2"
              >
                {actions.map((a) => (
                  <option key={a.action} value={a.action}>
                    {a.title} • {a.price}
                  </option>
                ))}
              </select>
            </div>

            <Button onClick={add} className="w-full">
              Начислить
            </Button>

            <Button variant="destructive" onClick={resetMine} className="w-full">
              Сбросить мою историю
            </Button>
          </CardContent>
        </Card>

        {/* Графики */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Статистика</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <Label htmlFor="filter">Фильтр по названию</Label>
              <Input
                id="filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="например, Поцелуй"
                className="max-w-xs"
              />
            </div>

            {/* Сколько раз каждое действие */}
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={countByAction}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="title" hide />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" name="Кол-во" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Накопленные очки */}
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cumulativePoints}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" hide />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="total" name="Сумма очков" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Таблица */}
      <Card>
        <CardHeader>
          <CardTitle>История начислений</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-2 pr-4">Время</th>
                  <th className="py-2 pr-4">Действие</th>
                  <th className="py-2 pr-4">Очки</th>
                </tr>
              </thead>
              <tbody>
                {ledger.map((e) => {
                  const a = actionMap[e.action];
                  const d = new Date(e.ts);
                  return (
                    <tr key={e.id} className="border-b last:border-b-0">
                      <td className="py-2 pr-4">{d.toLocaleString()}</td>
                      <td className="py-2 pr-4">{a?.title ?? e.action}</td>
                      <td className="py-2 pr-4 font-medium">{e.points}</td>
                    </tr>
                  );
                })}
                {ledger.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-muted-foreground">
                      Пока пусто. Начисли себе первую «милоту» 🙂
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
