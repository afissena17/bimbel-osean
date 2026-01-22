import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";

// Get student materials
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const packageId = searchParams.get("packageId");
    const registrationId = searchParams.get("registrationId");

    if (!packageId) {
      return NextResponse.json(
        { error: "Package ID diperlukan" },
        { status: 400 }
      );
    }

    // Get materials for this package (public or assigned to this registration)
    const materials = await prisma.studentMaterial.findMany({
      where: {
        bimbelPackageId: packageId,
        OR: [
          { isPublic: true },
          { registrationId: registrationId || undefined },
        ],
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ materials }, { status: 200 });
  } catch (error) {
    console.error("Get materials error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}

// Upload new material (admin only)
export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = getTokenFromHeader(authHeader);
    if (!token) {
      return NextResponse.json(
        { error: "Token diperlukan" },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload || payload.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      bimbelPackageId,
      registrationId,
      title,
      description,
      materialType,
      fileUrl,
      fileSize,
      isPublic,
    } = body;

    if (!bimbelPackageId || !title || !materialType || !fileUrl) {
      return NextResponse.json(
        { error: "Data tidak lengkap" },
        { status: 400 }
      );
    }

    const material = await prisma.studentMaterial.create({
      data: {
        bimbelPackageId,
        registrationId: registrationId || null,
        title,
        description,
        materialType,
        fileUrl,
        fileSize,
        isPublic: isPublic !== false,
        uploadedBy: payload.userId,
      },
    });

    return NextResponse.json(
      {
        message: "Materi berhasil diupload",
        material,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Upload material error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}
