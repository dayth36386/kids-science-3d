import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LANG, hasLang } from "@/lib/home";

/** "/" and each lesson's own address send readers on to Thai or English, whichever their browser prefers first. */
export function proxy(request: NextRequest) {
  const preferred = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((part) => part.split(";")[0].trim().slice(0, 2).toLowerCase())
    .find(hasLang);
  const base = request.nextUrl.pathname.replace(/\/$/, "");
  return NextResponse.redirect(
    new URL(`${base}/${preferred ?? DEFAULT_LANG}`, request.url),
  );
}

export const config = {
  matcher: [
    "/",
    "/sky",
    "/water",
    "/life",
    "/body",
    "/matter",
    "/force",
    "/light",
    "/plant",
    "/food-chain",
    "/sound",
    "/circuit",
    "/wind",
    "/rocks",
    "/hazards",
    "/planets",
    "/night-sky",
    "/breath",
    "/magnet",
    "/cell",
  ],
};
