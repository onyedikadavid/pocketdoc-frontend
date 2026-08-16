import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// Proxies image scans to your FastAPI service running the EfficientNetB0 classifier.
// Set AI_MODEL_API_URL (and AI_MODEL_API_KEY if your service requires one) in .env.
//
// Transport: multipart/form-data, field name "file" — matches FastAPI's UploadFile pattern.
//
// Expected response shape from your FastAPI /predict endpoint:
//   {
//     "success": true,
//     "top_prediction": { "class_name": string, "confidence": number },
//     "top_3_predictions": [{ "class_name": string, "confidence": number }, ...],
//     "triage_level": string   // e.g. "Low Risk" | "Moderate Risk" | "Urgent"
//   }
//
// If a patient is logged in, the result is saved to their scan history (Scan model).
// The image itself is stored as a base64 data URI directly in the database for now —
// swap this for a Cloudinary/S3 upload once those credentials are wired up, and store
// the resulting URL instead.

// How long to wait for YOUR FastAPI model before giving up.
// NOTE: Vercel serverless functions have their own hard ceiling regardless of
// this value — Hobby plan defaults to 10s (can be raised to 60s), Pro plans
// can go up to 300s (maxDuration below). If your model is slower than your
// plan's real ceiling, the platform will kill the function before this
// timeout fires and the client will see a generic error instead of the
// friendly one below. Check your plan's limits if scans keep failing.
export const maxDuration = 300;
const MODEL_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

function triageToEnum(raw: string): "LOW" | "MODERATE" | "URGENT" {
  const s = raw.toLowerCase();
  if (s.includes("urgent") || s.includes("high")) return "URGENT";
  if (s.includes("moderate") || s.includes("medium")) return "MODERATE";
  return "LOW";
}

export async function POST(req: NextRequest) {
  const modelUrl = process.env.AI_MODEL_API_URL;

  if (!modelUrl) {
    return NextResponse.json(
      {
        success: false,
        error:
          "AI_MODEL_API_URL is not set. Point it at your deployed FastAPI endpoint in .env, then redeploy.",
      },
      { status: 501 }
    );
  }

  try {
    const incomingForm = await req.formData();
    const file = incomingForm.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ success: false, error: "No file provided." }, { status: 400 });
    }

    const forwardForm = new FormData();
    forwardForm.append("file", file, file.name);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), MODEL_TIMEOUT_MS);

    let modelRes: Response;
    try {
      modelRes = await fetch(modelUrl, {
        method: "POST",
        headers: {
          ...(process.env.AI_MODEL_API_KEY
            ? { Authorization: `Bearer ${process.env.AI_MODEL_API_KEY}` }
            : {}),
        },
        body: forwardForm,
        signal: controller.signal,
      });
    } catch (fetchErr) {
      if (fetchErr instanceof DOMException && fetchErr.name === "AbortError") {
        return NextResponse.json(
          {
            success: false,
            error:
              "Your model service didn't respond within 5 minutes. Check that AI_MODEL_API_URL is correct and the service is running (not asleep/cold-started).",
          },
          { status: 504 }
        );
      }
      throw fetchErr;
    } finally {
      clearTimeout(timeoutId);
    }

    if (!modelRes.ok) {
      const text = await modelRes.text();
      return NextResponse.json(
        { success: false, error: `Model service responded with ${modelRes.status}: ${text}` },
        { status: 502 }
      );
    }

    const data = await modelRes.json();

    // Persist to scan history if a patient is logged in. Includes the
    // Grad-CAM heatmap and structured medical insights, if the model
    // service returned an `explanation` block.
    try {
      const session = await getSession();
      if (session?.role === "PATIENT" && session.profileId && data.top_3_predictions) {
        const bytes = Buffer.from(await file.arrayBuffer());
        const base64 = `data:${file.type};base64,${bytes.toString("base64")}`;

        const scan = await prisma.scan.create({
          data: {
            patientId: session.profileId,
            imageUrl: base64,
            predictions: data.top_3_predictions,
            triageLevel: triageToEnum(data.triage_level ?? "low"),
            heatmapImage: data.explanation?.heatmap_image || null,
            insights: data.explanation?.insights ?? undefined,
          },
        });

        // Attach the created scan's id so the frontend can link a doctor
        // booking to this specific scan (see /patient/doctors?scanId=...).
        data.scan_id = scan.id;
      }
    } catch (persistErr) {
      // Don't fail the whole request if persistence fails — the result still renders.
      console.error("Failed to persist scan:", persistErr);
    }

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Scan failed." },
      { status: 500 }
    );
  }
}
