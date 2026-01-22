import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";
import { sendEmail, verificationSuccessTemplate } from "@/lib/email";

interface Params {
  params: Promise<{ id: string }>;
}

// Get single registration
export async function GET(req: NextRequest, { params }: Params) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = getTokenFromHeader(authHeader || undefined);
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

    const registration = await prisma.registration.findUnique({
      where: { id },
      include: {
        user: true,
        bimbelPackage: true,
        payments: true,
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

// Update registration status (admin only)
export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = getTokenFromHeader(authHeader || undefined);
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

    const { status } = body;

    if (!["PENDING", "VERIFIED", "REJECTED"].includes(status)) {
      return NextResponse.json(
        { error: "Status tidak valid" },
        { status: 400 }
      );
    }

    const registration = await prisma.registration.update({
      where: { id },
      data: {
        status,
        verifiedAt: status === "VERIFIED" ? new Date() : null,
      },
      include: {
        user: true,
        bimbelPackage: true,
      },
    });

    // Send verification success email if status is VERIFIED
    if (status === "VERIFIED") {
      console.log("Admin updated status to VERIFIED. Attempting to send email to:", registration.email);
      try {
        await sendEmail(
          registration.email,
          verificationSuccessTemplate(registration.fullName)
        );
        console.log("✅ Verification success email sent to:", registration.email);
      } catch (emailError: any) {
        console.error("❌ Failed to send verification email. Error:", emailError?.message || emailError);
      }
    }

    return NextResponse.json(
      {
        message: "Status pendaftaran berhasil diperbarui",
        registration,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update registration error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}
