import { NextResponse } from "next/server";

export async function GET() {
  const uri = process.env.MONGODB_URI || "";
  const db = process.env.MONGODB_DB || "";
  const jwt = process.env.JWT_SECRET || "";
  // Redact sensitive values; only expose presence and minimal metadata
  const uriPreview = uri ? uri.split("@")[1]?.split("/")[0] || "set" : "missing"; // host preview
  return NextResponse.json({
    env: {
      MONGODB_URI: uri ? "set" : "missing",
      MONGODB_DB: db || "missing",
      JWT_SECRET: jwt ? "set" : "missing",
      uriHost: uri ? uriPreview : undefined,
    }
  });
}

