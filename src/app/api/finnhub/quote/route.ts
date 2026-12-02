import { NextRequest, NextResponse } from "next/server";
import { FINNHUB_API_KEY, FINNHUB_BASE_URL } from "@/config/finnhub";

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get("symbol") || "AAPL";

  if (!FINNHUB_API_KEY) {
    return NextResponse.json(
      {
        error: "missing_token",
        message:
          "Finnhub API key is not configured. Set NEXT_PUBLIC_FINNHUB_API_KEY in .env.local",
      },
      { status: 500 }
    );
  }

  try {
    const upstream = await fetch(
      `${FINNHUB_BASE_URL}/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(FINNHUB_API_KEY)}`,
      { cache: "no-store" }
    );

    const payload = await upstream.json();

    if (!upstream.ok) {
      return NextResponse.json(
        {
          error: "upstream_error",
          message:
            upstream.status === 401 || upstream.status === 403
              ? "Finnhub API key rejected"
              : `Finnhub request failed (${upstream.status})`,
        },
        { status: upstream.status }
      );
    }

    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(
      {
        error: "network_error",
        message: "Could not reach Finnhub",
      },
      { status: 502 }
    );
  }
}
