import { NextResponse } from "next/server";
import { getRates } from "@/lib/rates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const result = await getRates(true);
  return NextResponse.json({ rates: result.rates, stale: result.stale });
}
