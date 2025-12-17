import { NextRequest, NextResponse } from "next/server";
import { orchestrator } from "@/lib/agents";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      product,
      referenceImage,
      lighting,
      stylePreset,
      colorPalette,
      settings,
      mode,
      approvedSchema,
    } = body;

    if (!product || !product.name || !product.description) {
      return NextResponse.json(
        { error: "Invalid product data - name and description required" },
        { status: 400 }
      );
    }

    // Validate professional mode settings
    if (mode !== "professional") {
      return NextResponse.json(
        { error: "Invalid mode - must be professional" },
        { status: 400 }
      );
    }

    const professionalData = {
      product,
      referenceImage,
      lighting: lighting || "studio_3point",
      stylePreset: stylePreset || "luxury",
      colorPalette: colorPalette || ["#ffffff", "#f5f5f5", "#e0e0e0"],
      approvedSchema, // Pass the approved schema if provided
      settings: {
        aspectRatio: settings?.aspectRatio || "1024x1024",
        numImages: Math.min(Math.max(settings?.numImages || 4, 1), 12),
        cameraAngle: settings?.cameraAngle || "hero",
        lens: settings?.lens || "50mm",
        background: settings?.background || "white_studio",
        structureInfluence: Math.min(
          Math.max(settings?.structureInfluence || 0.75, 0),
          1
        ),
        styleConsistency: Math.min(
          Math.max(settings?.styleConsistency || 0.8, 0.3),
          1
        ),
        negativePrompt:
          settings?.negativePrompt ||
          "blurry, low quality, distorted, watermark, text, logo",
      },
    };

    const jobId = await orchestrator.startProfessionalGeneration(
      professionalData
    );

    return NextResponse.json({
      jobId,
      status: "queued",
      mode: "professional",
      estimatedTime: professionalData.settings.numImages * 30, // 30 seconds per image
    });
  } catch (error) {
    console.error("Professional generation API error:", error);
    return NextResponse.json(
      { error: "Failed to start professional generation" },
      { status: 500 }
    );
  }
}
