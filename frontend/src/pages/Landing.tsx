import React from "react";
import { Button } from "@/components/ui/button"; // если используешь shadcn/ui
import { Card, CardContent } from "@/components/ui/card";
import { Heart, ArrowRight, Coins, Squirrel, HandHeart, Laugh, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Landing() {
  const navigate = useNavigate();

  const goEconomy = () => navigate("/economy");

  return (
    <div className="min-h-screen bg-gradient-to-b from-cyan-200 via-teal-100 to-white text-slate-800">
      {/* HEADER */}
      <header className="mx-auto max-w-6xl flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2 font-semibold tracking-wide">
          <Heart className="h-6 w-6 text-rose-600" /> RomanceEconomy
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <a href="#about" className="hover:underline">О концепте</a>
          <a href="#rules" className="hover:underline">Правила</a>
          <a href="#tariffs" className="hover:underline">Тарифы милоты</a>
        </nav>
        <Button onClick={goEconomy} className="rounded-2xl">Экономическая часть</Button>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-6 pt-14 pb-24 text-center">
          <div className="mx-auto mb-4 w-14 h-14 rounded-full bg-rose-500/90 flex items-center justify-center shadow-lg">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900">
            Quality <span className="text-rose-600">Handcrafted</span> Romance
          </h1>
          <p className="mt-4 text-lg md:text-xl text-slate-600">
            Экономика нежности, где поцелуи — кредиты, объятия — дивиденды,
            а режим «Я — Суслик» включает карт-бланш на сюсюканье.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button onClick={goEconomy} size="lg" className="rounded-2xl">
              Перейти к Экономической части <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="mx-auto max-w-6xl px-6 pt-24 pb-10">
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="rounded-2xl shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <Coins className="h-5 w-5" />
                <h3 className="font-semibold">Любовные кредиты</h3>
              </div>
              <p className="text-slate-600 text-sm">
                Поцелуи, объятия и смех конвертируются в кредиты.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <HandHeart className="h-5 w-5" />
                <h3 className="font-semibold">Нежность по правилам</h3>
              </div>
              <p className="text-slate-600 text-sm">
                Зоны допуска, мягкие санкции и приоритет «недомужа».
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <Squirrel className="h-5 w-5" />
                <h3 className="font-semibold">Режим «Я — Суслик»</h3>
              </div>
              <p className="text-slate-600 text-sm">
                Магическая фраза даёт карт-бланш на сюсюканье и бонусы.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-10 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} RomanceEconomy — любовь как лучший актив.
        Сделано с <Heart className="inline h-4 w-4" /> и немного <Laugh className="inline h-4 w-4" />.
      </footer>
    </div>
  );
}
