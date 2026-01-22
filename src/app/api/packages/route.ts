import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";
import { bimbelPackageSchema } from "@/lib/validation";

// Get all active packages
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");

    const where: any = {
      isActive: true,
    };

    if (type && ["TNI", "POLRI", "KEDINASAN"].includes(type)) {
      where.type = type;
    }

    const packages = await prisma.bimbelPackage.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ packages }, { status: 200 });
  } catch (error) {
    console.error("Get packages error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}

// Create new package (admin only)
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

    const validation = bimbelPackageSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const {
      name,
      type,
      description,
      price,
      durationDays,
      startDate,
      endDate,
      isActive,
    } = validation.data;

    const bimbelPackage = await prisma.bimbelPackage.create({
      data: {
        name,
        type,
        description,
        price,
        durationDays,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        isActive,
      },
    });

    return NextResponse.json(
      {
        message: "Paket bimbel berhasil dibuat",
        bimbelPackage,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create package error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}
