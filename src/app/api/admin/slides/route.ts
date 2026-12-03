
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Slide from "@/models/Slide";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Récupérer toutes les diapositives
export async function GET() {
  try {
    await connectDB();

    const slides = await Slide.find({})
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      slides,
    });
  } catch (error) {
    console.error("Erreur récupération slides :", error);

    return NextResponse.json(
      { success: false, message: "Impossible de charger les diapositives." },
      { status: 500 }
    );
  }
}

// Ajouter une diapositive
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const image = String(body.image || "").trim();
    const title = String(body.title || "").trim();

    if (!image || !title) {
      return NextResponse.json(
        {
          success: false,
          message: "L'image et le titre sont obligatoires.",
        },
        { status: 400 }
      );
    }

    const slide = await Slide.create({
      image,
      title,
      category: String(body.category || "Actualité").trim(),
      description: String(body.description || "").trim(),
      button: String(body.button || "Découvrir").trim(),
      link: String(body.link || "/infos/articles").trim(),
      active: body.active !== false,
      order: Number.isFinite(Number(body.order))
        ? Number(body.order)
        : 0,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Diapositive ajoutée avec succès.",
        slide,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erreur création slide :", error);

    return NextResponse.json(
      { success: false, message: "Impossible de créer la diapositive." },
      { status: 500 }
    );
  }
}
