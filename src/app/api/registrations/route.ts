import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";
import { registrationSchema } from "@/lib/validation";
import { sendEmail, registrationSuccessTemplate } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    // Verify auth
    const authHeader = req.headers.get("authorization");
    const token = getTokenFromHeader(authHeader || undefined);
    if (!token) {
      return NextResponse.json(
        { error: "Token diperlukan" },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "Token tidak valid" },
        { status: 401 }
      );
    }

    const body = await req.json();

    // Validate input
    const validation = registrationSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // Check if user already has a registration
    const existingReg = await prisma.registration.findUnique({
      where: { userId: payload.userId },
    });

    if (existingReg) {
      return NextResponse.json(
        { error: "Anda sudah memiliki pendaftaran aktif" },
        { status: 400 }
      );
    }

    // Verify bimbel package exists
    const bimbelPackage = await prisma.bimbelPackage.findUnique({
      where: { id: validation.data.bimbelPackageId },
    });

    if (!bimbelPackage) {
      return NextResponse.json(
        { error: "Paket bimbel tidak ditemukan" },
        { status: 404 }
      );
    }

    const {
      bimbelPackageId,
      fullName,
      email,
      phone,
      dateOfBirth,
      address,
      city,
      province,
      zipCode,
      currentEducation,
      educationYear,
      schoolName,
      averageScore,
      parentName,
      parentPhone,
    } = validation.data;

    // Create registration
    const registration = await prisma.registration.create({
      data: {
        userId: payload.userId,
        bimbelPackageId,
        fullName,
        email,
        phone,
        dateOfBirth: new Date(dateOfBirth),
        address,
        city,
        province,
        zipCode,
        currentEducation,
        educationYear,
        schoolName,
        averageScore,
        parentName,
        parentPhone,
        status: "PENDING",
      },
      include: {
        bimbelPackage: true,
      },
    });

    // Send welcome email
    try {
      await sendEmail(
        email,
        registrationSuccessTemplate(fullName, email, bimbelPackage.name)
      );
      console.log("✅ Registration success email sent to:", email);
    } catch (emailError) {
      console.error("❌ Failed to send registration email:", emailError);
      // Continue even if email fails
    }

    return NextResponse.json(
      {
        message: "Pendaftaran berhasil dibuat",
        registration,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);

    // Check for unique constraint error
    if (error instanceof Error && error.message.includes("Unique constraint")) {
      return NextResponse.json(
        { error: "Anda sudah memiliki pendaftaran aktif. Silakan hubungi admin untuk membuat pendaftaran baru." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Terjadi kesalahan saat pendaftaran: " + (error instanceof Error ? error.message : "Unknown error") },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    // Verify auth
    const authHeader = req.headers.get("authorization");
    const token = getTokenFromHeader(authHeader || undefined);
    if (!token) {
      return NextResponse.json(
        { error: "Token diperlukan" },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "Token tidak valid" },
        { status: 401 }
      );
    }

    // Get user's registration
    const registration = await prisma.registration.findUnique({
      where: { userId: payload.userId },
      include: {
        bimbelPackage: {
          include: {
            classSchedules: true,
            materials: true,
          },
        },
        payments: true,
        materials: true,
      },
    });

    if (!registration) {
      return NextResponse.json(
        { error: "Pendaftaran tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ registration }, { status: 200 });
  } catch (error) {
    console.error("Get registration error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}
