import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth";

export const config = {
  matcher: ["/((?!_next|api/unlock|favicon|icon-|manifest|.*\\.(?:png|svg|ico|webmanifest)).*)"],
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/lock") return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE.name)?.value;
  const ok = await verifySessionToken(token);
  if (ok) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/lock";
  url.search = "";
  return NextResponse.redirect(url);
}
