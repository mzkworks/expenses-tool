import { NextRequest, NextResponse } from "next/server";
import { readState, writeState } from "@/lib/blob";
import { getRates } from "@/lib/rates";
import type { State } from "@/lib/state";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const [state, ratesResult] = await Promise.all([readState(), getRates(false)]);
  return NextResponse.json({
    state,
    rates: ratesResult.rates,
    ratesStale: ratesResult.stale,
  });
}

export async function PUT(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }
  if (!isState(body)) {
    return NextResponse.json({ error: "bad state" }, { status: 400 });
  }
  const next: State = { ...body, updatedAt: new Date().toISOString() };
  await writeState(next);
  return NextResponse.json({ ok: true, state: next });
}

function isState(v: unknown): v is State {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  if (!Array.isArray(o.entries)) return false;
  for (const e of o.entries as unknown[]) {
    if (!e || typeof e !== "object") return false;
    const r = e as Record<string, unknown>;
    if (typeof r.id !== "string") return false;
    if (typeof r.kind !== "string") return false;
    if (typeof r.name !== "string") return false;
    if (typeof r.amount !== "number" || !Number.isFinite(r.amount)) return false;
    if (typeof r.currency !== "string") return false;
    if (typeof r.updatedAt !== "string") return false;
    if (
      r.monthlyPayment !== undefined &&
      (typeof r.monthlyPayment !== "number" || !Number.isFinite(r.monthlyPayment))
    )
      return false;
    if (
      r.paymentDay !== undefined &&
      (typeof r.paymentDay !== "number" || r.paymentDay < 1 || r.paymentDay > 28)
    )
      return false;
  }
  return true;
}
