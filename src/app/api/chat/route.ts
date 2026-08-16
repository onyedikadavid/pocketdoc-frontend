import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

// Proxies the pre-consultation chatbot to your FastAPI service's
// POST /chat/stream endpoint (Server-Sent Events).
//
// Base URL resolution: uses NEXT_PUBLIC_FASTAPI_URL if set (recommended —
// this should just be your FastAPI service's root, e.g.
// https://your-service.onrender.com, no trailing path). Falls back to
// stripping "/predict" off AI_MODEL_API_URL if NEXT_PUBLIC_FASTAPI_URL isn't set.
export const maxDuration = 60;

function resolveChatUrl(): string | null {
  const base = process.env.NEXT_PUBLIC_FASTAPI_URL || process.env.AI_MODEL_API_URL?.replace(/\/predict\/?$/, "");
  if (!base) return null;
  return `${base.replace(/\/$/, "")}/chat/stream`;
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") {
    return NextResponse.json({ error: "Log in as a patient to use the assistant." }, { status: 401 });
  }

  const chatUrl = resolveChatUrl();
  if (!chatUrl) {
    return NextResponse.json(
      {
        error:
          "Set NEXT_PUBLIC_FASTAPI_URL (your FastAPI service's base URL) in .env, then redeploy.",
      },
      { status: 501 }
    );
  }

  try {
    const body = await req.json();

    const modelRes = await fetch(chatUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.AI_MODEL_API_KEY
          ? { Authorization: `Bearer ${process.env.AI_MODEL_API_KEY}` }
          : {}),
      },
      body: JSON.stringify(body),
    });

    if (!modelRes.ok || !modelRes.body) {
      const text = await modelRes.text().catch(() => "");
      return NextResponse.json(
        { error: `Chat service responded with ${modelRes.status}: ${text}` },
        { status: 502 }
      );
    }

    // Stream the SSE response straight through to the client.
    return new Response(modelRes.body, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Chat request failed." },
      { status: 500 }
    );
  }
}
