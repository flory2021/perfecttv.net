
import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Aucune image reçue." },
        { status: 400 }
      );
    }

    if (!allowedTypes[file.type]) {
      return NextResponse.json(
        { success: false, message: "Format d'image non autorisé." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "L'image ne doit pas dépasser 5 Mo." },
        { status: 400 }
      );
    }

    const extension = allowedTypes[file.type];
    const filename = `${randomUUID()}${extension}`;
    const uploadDirectory = path.join(
      process.cwd(),
      "public",
      "uploads",
      "slides"
    );

    await mkdir(uploadDirectory, { recursive: true });

    const bytes = await file.arrayBuffer();
    await writeFile(
      path.join(uploadDirectory, filename),
      Buffer.from(bytes)
    );

    return NextResponse.json({
      success: true,
      image: `/uploads/slides/${filename}`,
    });
  } catch (error) {
    console.error("Erreur upload slider:", error);

    return NextResponse.json(
      { success: false, message: "Erreur lors de l'envoi de l'image." },
      { status: 500 }
    );
  }
}
