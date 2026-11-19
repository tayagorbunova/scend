import { NextResponse, type NextRequest } from "next/server";
import { PANEL_HEADER, PANEL_PARAM } from "@/lib/panel/panel";

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);

  headers.set(PANEL_HEADER, request.nextUrl.searchParams.get(PANEL_PARAM) ?? "");

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/|api/|.*\\..*).*)"],
};
