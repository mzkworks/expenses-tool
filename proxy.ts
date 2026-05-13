import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  setSessionCookie,
  verifySessionToken,
  SESSION_COOKIE,
} from "@/lib/auth";

export const config = {
  matcher: ["/((?!_next|api/unlock|favicon|icon-|manifest|.*\\.(?:png|svg|ico|webmanifest)).*)"],
};

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/lock") return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE.name)?.value;
  const ok = await verifySessionToken(token);
  if (ok) {
    // Refresh the cookie so the 5-minute idle clock resets on every activity.
    const res = NextResponse.next();
    const fresh = await createSessionToken();
    setSessionCookie(res, fresh);
    return res;
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/lock";
  url.search = "";
  return NextResponse.redirect(url);
}
