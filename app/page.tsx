"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { inferTimezoneFromBirthplace } from "@/lib/saju/timezone";

type FormState = {
  name: string;
  fullName: string;
  gender: "male" | "female" | "other";
  birthDatetime: string;
  birthplace: string;
  timezone: string;
};

const INITIAL_FORM: FormState = {
  name: "",
  fullName: "",
  gender: "male",
  birthDatetime: "",
  birthplace: "",
  timezone: "",
};

export default function Home() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const inferredTimezone = useMemo(() => inferTimezoneFromBirthplace(form.birthplace) ?? "Asia/Seoul", [form.birthplace]);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!form.name || !form.fullName || !form.birthDatetime || !form.birthplace) {
      setError("필수 항목을 모두 입력해 주세요.");
      return;
    }
    const normalizedDate = form.birthDatetime.replace("T", " ");
    const datetimeReg = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/;
    if (!datetimeReg.test(normalizedDate)) {
      setError("생년월일시는 YYYY-MM-DD HH:mm 형식이어야 합니다.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("/api/calc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          birthDatetime: normalizedDate,
          timezone: form.timezone.trim() || inferredTimezone,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "계산 중 오류가 발생했습니다.");
        return;
      }
      sessionStorage.setItem("sajuResult", JSON.stringify(data));
      router.push("/result");
    } catch {
      setError("서버 연결에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-4 py-10 sm:px-6">
      <section className="panel w-full p-5 shadow-sm sm:p-8">
        <p className="title-font text-sm tracking-[0.2em] text-[var(--accent)]">SAJU LIFE CURVE</p>
        <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">사주 기반 연도별 인생 굴곡 그래프</h1>
        <p className="mt-2 text-sm text-slate-600">입력 정보를 바탕으로 사주/대운/세운과 연도별 점수를 계산합니다.</p>

        <form className="mt-6 grid grid-cols-1 gap-4" onSubmit={onSubmit}>
          <label className="text-sm">
            이름(닉네임)
            <input
              className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="닉네임"
              required
            />
          </label>
          <label className="text-sm">
            성명(실명)
            <input
              className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2"
              value={form.fullName}
              onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
              placeholder="홍길동"
              required
            />
          </label>
          <label className="text-sm">
            성별
            <select
              className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2"
              value={form.gender}
              onChange={(e) => setForm((prev) => ({ ...prev, gender: e.target.value as FormState["gender"] }))}
            >
              <option value="male">남</option>
              <option value="female">여</option>
              <option value="other">기타</option>
            </select>
          </label>
          <label className="text-sm">
            생년월일시 (YYYY-MM-DD HH:mm)
            <input
              type="datetime-local"
              className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2"
              value={form.birthDatetime}
              onChange={(e) => setForm((prev) => ({ ...prev, birthDatetime: e.target.value }))}
              required
            />
          </label>
          <label className="text-sm">
            태어난 곳 (도시/국가)
            <input
              className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2"
              value={form.birthplace}
              onChange={(e) => setForm((prev) => ({ ...prev, birthplace: e.target.value }))}
              placeholder="Seoul, Korea"
              required
            />
          </label>
          <label className="text-sm">
            시간대 (IANA TZ)
            <input
              className="mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2"
              value={form.timezone}
              onChange={(e) => setForm((prev) => ({ ...prev, timezone: e.target.value }))}
              placeholder={`미입력 시 자동 추정: ${inferredTimezone}`}
            />
          </label>

          {error ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-lg bg-[var(--accent)] px-4 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "계산 중..." : "그래프 보기"}
          </button>
        </form>
      </section>
    </main>
  );
}
