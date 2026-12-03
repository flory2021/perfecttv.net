
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Slide from "@/models/Slide";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: {
    id: string;
  };
};

export async function PUT(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { success: false, message: "Identifiant invalide." },
        { status: 400 }
      );
    }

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

    const slide = await Slide.findByIdAndUpdate(
      params.id,
      {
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
      },
      { new: true, runValidators: true }
    );

    if (!slide) {
      return NextResponse.json(
        { success: false, message: "Diapositive introuvable." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Diapositive modifiée avec succès.",
      slide,
    });
  } catch (error) {
    console.error("Erreur modification slide :", error);

    return NextResponse.json(
      { success: false, message: "Impossible de modifier la diapositive." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { success: false, message: "Identifiant invalide." },
        { status: 400 }
      );
    }

    await connectDB();

    const slide = await Slide.findByIdAndDelete(params.id);

    if (!slide) {
      return NextResponse.json(
        { success: false, message: "Diapositive introuvable." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Diapositive supprimée avec succès.",
    });
  } catch (error) {
    console.error("Erreur suppression slide :", error);

    return NextResponse.json(
      { success: false, message: "Impossible de supprimer la diapositive." },
      { status: 500 }
    );
  }
}
