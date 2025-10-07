import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/vault")) {
    const token = req.cookies.get("auth")?.value || "";
    if (!token) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
  }
  if (pathname === "/api/auth/logout" && req.method === "POST") {
    const res = NextResponse.redirect(new URL("/", req.url));
    res.cookies.set("auth", "", { path: "/", maxAge: 0 });
    return res;
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/vault", "/api/auth/logout"],
};

