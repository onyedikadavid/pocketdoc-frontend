import { NextRequest, NextResponse } from "next/server";

// This route proxies image scans to your own FastAPI/Flask service running the
// EfficientNetB0 classifier described in the PRD. Set AI_MODEL_API_URL (and
// AI_MODEL_API_KEY if your service requires one) in .env.
//
// Expected contract for your model service:
//   POST { image: "<base64>" }
//   -> { predictions: [{ label: string, confidence: number }], triageLevel: "low" | "moderate" | "urgent" }
//
// Swap the fetch below to match your model's actual request/response shape if it differs.

export async function POST(req: NextRequest) {
  const modelUrl = process.env.AI_MODEL_API_URL;

  if (!modelUrl) {
    return NextResponse.json(
      {
        error:
          "AI_MODEL_API_URL is not set. Point it at your deployed model endpoint in .env, then restart the dev server.",
      },
      { status: 501 }
    );
  }

  try {
    const body = await req.json();
    const { image } = body as { image?: string };

    if (!image) {
      return NextResponse.json({ error: "No image provided." }, { status: 400 });
    }

    const modelRes = await fetch(modelUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.AI_MODEL_API_KEY
          ? { Authorization: `Bearer ${process.env.AI_MODEL_API_KEY}` }
          : {}),
      },
      body: JSON.stringify({ image }),
    });

    if (!modelRes.ok) {
      const text = await modelRes.text();
      return NextResponse.json(
        { error: `Model service responded with ${modelRes.status}: ${text}` },
        { status: 502 }
      );
    }

    const data = await modelRes.json();

    // TODO: once Prisma is connected to a live DB, persist this via
    // prisma.scan.create({ data: { patientId, imageUrl, predictions: data.predictions, triageLevel: ... } })

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Scan failed." },
      { status: 500 }
    );
  }
}
