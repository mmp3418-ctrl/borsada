import { NextRequest, NextResponse } from "next/server";
import { FINNHUB_API_KEY, FINNHUB_BASE_URL } from "@/config/finnhub";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const endpoint = path.join("/");

  if (!FINNHUB_API_KEY) {
    return NextResponse.json(
      { error: "missing_token", message: "Finnhub API key is not configured" },
      { status: 500 }
    );
  }

  const upstreamUrl = new URL(`${FINNHUB_BASE_URL}/${endpoint}`);
  request.nextUrl.searchParams.forEach((value, key) => {
    if (key !== "token") upstreamUrl.searchParams.set(key, value);
  });
  upstreamUrl.searchParams.set("token", FINNHUB_API_KEY);

  try {
    const upstream = await fetch(upstreamUrl.toString(), { cache: "no-store" });
    const payload = await upstream.json();

    if (!upstream.ok) {
      return NextResponse.json(
        {
          error: "upstream_error",
          message: `Finnhub ${endpoint} failed (${upstream.status})`,
          payload,
        },
        { status: upstream.status }
      );
    }

    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(
      { error: "network_error", message: "Could not reach Finnhub" },
      { status: 502 }
    );
  }
}
