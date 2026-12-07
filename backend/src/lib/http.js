import { NextResponse } from "next/server";

export function response(data, status = 200, request) {
  const result = NextResponse.json(data, { status });
  const origin = request?.headers.get("origin");
  if (origin && origin === process.env.FRONTEND_ORIGIN) {
    result.headers.set("Access-Control-Allow-Origin", origin);
    result.headers.set("Access-Control-Allow-Credentials", "true");
    result.headers.set("Vary", "Origin");
  }
  result.headers.set("Cache-Control", "no-store");
  return result;
}

export function options(request) {
  const result = new NextResponse(null, { status: 204 });
  const origin = request.headers.get("origin");
  if (origin && origin === process.env.FRONTEND_ORIGIN) { result.headers.set("Access-Control-Allow-Origin", origin); result.headers.set("Access-Control-Allow-Credentials", "true"); result.headers.set("Vary", "Origin"); }
  result.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  result.headers.set("Access-Control-Allow-Headers", "Content-Type");
  return result;
}

export function checkOrigin(request) {
  const origin = request.headers.get("origin");
  return !origin || origin === process.env.FRONTEND_ORIGIN;
}

export async function body(request) {
  try { return await request.json(); } catch { return null; }
}

export function failure(error, request) {
  console.error(error);
  return response({ error: "Server error. Please try again." }, 500, request);
}
