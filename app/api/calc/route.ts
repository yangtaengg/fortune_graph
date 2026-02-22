import { NextResponse } from "next/server";
import { calculateSaju } from "@/lib/saju/engine";
import type { CalcInput } from "@/lib/saju/types";

function validateBody(raw: unknown): CalcInput {
  if (!raw || typeof raw !== "object") {
    throw new Error("요청 본문이 비어 있습니다.");
  }
  const b = raw as Record<string, unknown>;
  const name = String(b.name ?? "").trim();
  const fullName = String(b.fullName ?? "").trim();
  const gender = String(b.gender ?? "").trim();
  const birthDatetime = String(b.birthDatetime ?? "").trim();
  const birthplace = String(b.birthplace ?? "").trim();
  const timezone = String(b.timezone ?? "").trim();

  if (!name || !fullName || !gender || !birthDatetime || !birthplace) {
    throw new Error("필수값이 누락되었습니다. 모든 필드를 입력해 주세요.");
  }
  if (!["male", "female", "other"].includes(gender)) {
    throw new Error("성별 값이 올바르지 않습니다.");
  }
  return {
    name,
    fullName,
    gender: gender as CalcInput["gender"],
    birthDatetime,
    birthplace,
    timezone: timezone || undefined,
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = validateBody(body);
    const result = calculateSaju(input);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "계산 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
