
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Slide from "@/models/Slide";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();

    const slides = await Slide.find({ active: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const formattedSlides = slides.map((slide) => ({
      ...slide,
      _id: String(slide._id),
    }));

    return NextResponse.json({
      success: true,
      slides: formattedSlides,
    });
  } catch (error) {
    console.error("Erreur récupération slider:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Impossible de récupérer les diapositives.",
      },
      { status: 500 }
    );
  }
}
