import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";

// Get all class schedules for a package
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const packageId = searchParams.get("packageId");

    if (!packageId) {
      return NextResponse.json(
        { error: "Package ID diperlukan" },
        { status: 400 }
      );
    }

    const schedules = await prisma.classSchedule.findMany({
      where: {
        bimbelPackageId: packageId,
        isActive: true,
      },
      orderBy: [
        { dayOfWeek: "asc" },
        { startTime: "asc" },
      ],
    });

    return NextResponse.json({ schedules }, { status: 200 });
  } catch (error) {
    console.error("Get schedules error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}

// Create new class schedule (admin only)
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
      title,
      description,
      dayOfWeek,
      startTime,
      endTime,
      instructor,
      location,
    } = body;

    if (!bimbelPackageId || !title || !dayOfWeek || !startTime || !endTime) {
      return NextResponse.json(
        { error: "Data tidak lengkap" },
        { status: 400 }
      );
    }

    const schedule = await prisma.classSchedule.create({
      data: {
        bimbelPackageId,
        title,
        description,
        dayOfWeek,
        startTime,
        endTime,
        instructor,
        location,
        isActive: true,
      },
    });

    return NextResponse.json(
      {
        message: "Jadwal kelas berhasil dibuat",
        schedule,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create schedule error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}
