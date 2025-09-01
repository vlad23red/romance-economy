import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Role = "syusik" | "nedomuzh";

export default function Auth(): JSX.Element {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  // если уже залогинен — уводим в экономику
  useEffect(() => {
    if (user) navigate("/economy", { replace: true });
  }, [user, navigate]);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [loginField, setLoginField] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("syusik");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!loginField.trim() || !password.trim()) {
      setError("Введите логин и пароль");
      return;
    }

    setLoading(true);
    try {
      let ok = false;
      if (mode === "login") {
        ok = await login(loginField.trim(), password);
      } else {
        ok = await register(loginField.trim(), password, role);
      }
      if (ok) {
        navigate("/economy", { replace: true });
      } else {
        setError(mode === "login" ? "Неверный логин или пароль" : "Не удалось зарегистрироваться");
      }
    } catch (err: any) {
      setError(err?.message || "Что-то пошло не так");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">
            {mode === "login" ? "Вход" : "Регистрация"}
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login">Логин</Label>
              <Input
                id="login"
                autoComplete="username"
                value={loginField}
                onChange={(e) => setLoginField(e.target.value)}
                placeholder="Введите логин"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Пароль</Label>
              <Input
                id="password"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль"
              />
            </div>

            {mode === "register" && (
              <div className="space-y-2">
                <Label htmlFor="role">Роль</Label>
                <select
                  id="role"
                  className="w-full rounded-md border px-3 py-2"
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                >
                  <option value="syusik">syusik (сюсик)</option>
                  <option value="nedomuzh">nedomuzh (даже недомуж)</option>
                </select>
              </div>
            )}

            {error && (
              <p className="text-sm text-red-600">
                {error}
              </p>
            )}

            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? "Подождите..." : mode === "login" ? "Войти" : "Зарегистрироваться"}
            </Button>
          </form>

          <div className="mt-4 text-sm flex items-center justify-between">
            <span className="text-muted-foreground">
              {mode === "login" ? "Нет аккаунта?" : "Уже есть аккаунт?"}
            </span>
            <Button
              type="button"
              variant="link"
              className="px-0"
              onClick={() => {
                setError(null);
                setMode(mode === "login" ? "register" : "login");
              }}
            >
              {mode === "login" ? "Регистрация" : "Войти"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
