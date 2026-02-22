"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CalcResult } from "@/lib/saju/types";

const CATEGORIES = [
  { key: "overall", label: "종합운" },
  { key: "love", label: "연애운" },
  { key: "career", label: "직업운" },
  { key: "health", label: "건강운" },
  { key: "wealth", label: "재물운" },
  { key: "benefactor", label: "귀인운" },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]["key"];

type TooltipRow = CalcResult["scores"]["byYear"][number];

function getSavedResult(): CalcResult | null {
  if (typeof window === "undefined") {
    return null;
  }
  const raw = sessionStorage.getItem("sajuResult");
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as CalcResult;
  } catch {
    return null;
  }
}

export default function ResultPage() {
  const [selected, setSelected] = useState<CategoryKey>("overall");
  const [data] = useState<CalcResult | null>(() => getSavedResult());
  const [ageRange, setAgeRange] = useState<[number, number]>([0, 90]);

  const chartData = useMemo(() => {
    if (!data) {
      return [];
    }
    return data.scores.byYear.filter((row) => row.age >= ageRange[0] && row.age <= ageRange[1]);
  }, [ageRange, data]);

  const currentYear = new Date().getFullYear();
  const selectedYear = currentYear;
  const selectedSaeun = data?.luck.saeun.find((it) => it.year === selectedYear) ?? data?.luck.saeun[0];

  if (!data) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-2xl items-center px-4">
        <section className="panel w-full p-6">
          <h1 className="text-xl font-semibold">결과 데이터가 없습니다.</h1>
          <p className="mt-2 text-sm text-slate-600">입력 페이지에서 다시 계산해 주세요.</p>
          <Link href="/" className="mt-4 inline-block rounded-lg bg-[var(--accent)] px-4 py-2 text-white">
            입력 페이지로
          </Link>
        </section>
      </main>
    );
  }

  const nowPoint = data.scores.byYear.find((it) => it.year === currentYear) ?? data.scores.byYear[0];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="panel p-4 sm:p-6">
        <p className="title-font text-xs tracking-[0.2em] text-[var(--accent)]">RESULT DASHBOARD</p>
        <h1 className="mt-1 text-xl font-semibold sm:text-2xl">{data.profile.name}님의 연도별 운 흐름</h1>
        <p className="mt-1 text-sm text-slate-600">기본 선택은 종합운이며, 버튼으로 카테고리를 전환할 수 있습니다.</p>

        <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3">
          {CATEGORIES.map((item) => {
            const active = selected === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setSelected(item.key)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  active ? "bg-[var(--accent)] text-white" : "bg-[var(--accent-soft)] text-emerald-900 hover:opacity-90"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <section className="panel mt-4 p-3 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
          <span className="font-medium">연령 범위</span>
          <input
            type="range"
            min={0}
            max={90}
            value={ageRange[0]}
            onChange={(e) =>
              setAgeRange((range) => [Math.min(Number(e.target.value), range[1]), range[1]])
            }
          />
          <input
            type="range"
            min={0}
            max={90}
            value={ageRange[1]}
            onChange={(e) => setAgeRange(([from]) => [from, Math.max(from, Number(e.target.value))])}
          />
          <span>
            {ageRange[0]}세 ~ {ageRange[1]}세
          </span>
        </div>

        <div className="h-[320px] w-full sm:h-[420px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 16, right: 16, left: 0, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="4 4" stroke="#d9cfb4" />
              <XAxis dataKey="year" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) {
                    return null;
                  }
                  const row = payload[0].payload as TooltipRow;
                  const saeun = data.luck.saeun.find((it) => it.year === row.year);
                  return (
                    <div className="rounded-lg border border-[var(--line)] bg-white p-3 text-xs shadow-md">
                      <p>
                        <strong>{row.year}년</strong> / {row.age}세
                      </p>
                      <p>
                        세운: {saeun?.ganji ?? "-"} ({saeun?.tenGod ?? "-"})
                      </p>
                      <p>
                        점수: {row[selected]}점 ({CATEGORIES.find((it) => it.key === selected)?.label})
                      </p>
                      <p>키워드: {row.keywords.join(", ")}</p>
                    </div>
                  );
                }}
              />
              {data.luck.daeun.map((d) => {
                const x = data.profile.birthDatetimeISO.slice(0, 4);
                const birthYear = Number(x);
                const boundaryYear = birthYear + d.startAge;
                return <ReferenceLine key={boundaryYear} x={boundaryYear} stroke="#b3a37f" strokeDasharray="3 3" />;
              })}
              <Line type="monotone" dataKey={selected} stroke="#1f6f5f" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className="panel p-4">
          <h2 className="font-semibold">자동 계산 요약</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>생년월시: {data.profile.birthDatetimeISO.replace("T", " ")} ({data.profile.timezone})</li>
            <li>
              사주팔자: {data.saju.pillars.year.stem}
              {data.saju.pillars.year.branch} / {data.saju.pillars.month.stem}
              {data.saju.pillars.month.branch} / {data.saju.pillars.day.stem}
              {data.saju.pillars.day.branch} / {data.saju.pillars.hour.stem}
              {data.saju.pillars.hour.branch}
            </li>
            <li>
              오행분포: 목 {data.saju.fiveElements.wood}, 화 {data.saju.fiveElements.fire}, 토 {data.saju.fiveElements.earth}, 금 {data.saju.fiveElements.metal}, 수 {data.saju.fiveElements.water}
            </li>
            <li>
              대운(현재 기준): {data.luck.daeun.find((d) => nowPoint.age >= d.startAge && nowPoint.age <= d.endAge)?.startAge}~
              {data.luck.daeun.find((d) => nowPoint.age >= d.startAge && nowPoint.age <= d.endAge)?.endAge}세,
              {" "}
              {data.luck.daeun.find((d) => nowPoint.age >= d.startAge && nowPoint.age <= d.endAge)?.ganji}
            </li>
            <li>
              세운(선택 연도): {selectedSaeun?.year}년 {selectedSaeun?.ganji} ({selectedSaeun?.tenGod})
            </li>
            <li>
              선택 카테고리 점수: {selectedSaeun?.year}년 {data.scores.byYear.find((it) => it.year === (selectedSaeun?.year ?? 0))?.[selected] ?? "-"}점
            </li>
          </ul>
        </article>

        <article className="panel p-4">
          <h2 className="font-semibold">구간별 해석 ({CATEGORIES.find((it) => it.key === selected)?.label})</h2>
          <div className="mt-3 space-y-3 text-sm leading-6">
            {(data.explanations?.[selected] ?? []).map((item) => (
              <p key={item.range}>
                <span className="font-semibold">{item.range}</span>: {item.text}
              </p>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}
