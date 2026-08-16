import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { uploadToCloudinary } from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR" || !session.profileId) {
    return NextResponse.json({ error: "Not signed in as a doctor." }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json({ error: "File must be under 10MB." }, { status: 400 });
    }

    const result = await uploadToCloudinary(file, "pocketdoc/doctor-verification");

    const profile = await prisma.doctorProfile.update({
      where: { id: session.profileId },
      data: { licenseDocUrl: result.secure_url, verified: false },
    });

    return NextResponse.json({ licenseDocUrl: profile.licenseDocUrl });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 }
    );
  }
}
