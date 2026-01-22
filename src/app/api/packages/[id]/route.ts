import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";
import { bimbelPackageSchema } from "@/lib/validation";

interface Params {
  params: Promise<{ id: string }>;
}

// Get single package
export async function GET(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;

    const bimbelPackage = await prisma.bimbelPackage.findUnique({
      where: { id },
    });

    if (!bimbelPackage) {
      return NextResponse.json(
        { error: "Paket tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ bimbelPackage }, { status: 200 });
  } catch (error) {
    console.error("Get package error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}

// Update package (admin only)
export async function PATCH(req: NextRequest, { params }: Params) {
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

    const { id } = await params;
    const body = await req.json();

    const validation = bimbelPackageSchema.partial().safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data: any = { ...validation.data };
    if (data.startDate) data.startDate = new Date(data.startDate);
    if (data.endDate) data.endDate = new Date(data.endDate);

    const bimbelPackage = await prisma.bimbelPackage.update({
      where: { id },
      data,
    });

    return NextResponse.json(
      {
        message: "Paket bimbel berhasil diperbarui",
        bimbelPackage,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update package error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}

// Delete package (admin only)
export async function DELETE(req: NextRequest, { params }: Params) {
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

    const { id } = await params;

    await prisma.bimbelPackage.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Paket bimbel berhasil dihapus" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete package error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}
