import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { sendEmail, resetPasswordTemplate } from "@/lib/email";

export async function POST(req: Request) {
    try {
        const { email } = await req.json();

        if (!email) {
            return NextResponse.json(
                { message: "Email is required" },
                { status: 400 }
            );
        }

        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            // Security: Don't reveal if user exists or not, but for this app we'll be helpful
            // or we can simulate success. Let's return a success message regardless to prevent enumeration
            // but only send email if user exists.
            return NextResponse.json(
                { message: "If your email is registered, you will receive a reset link shortly." },
                { status: 200 }
            );
        }

        // Generate token
        const resetToken = crypto.randomBytes(32).toString("hex");
        const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

        // Update user
        await prisma.user.update({
            where: { id: user.id },
            data: {
                resetToken,
                resetTokenExpiry,
            },
        });

        // Send email
        const resetLink = `${process.env.NEXT_PUBLIC_API_URL}/reset-password?token=${resetToken}`;
        await sendEmail(
            email,
            resetPasswordTemplate(email, resetLink)
        );

        return NextResponse.json(
            { message: "If your email is registered, you will receive a reset link shortly." },
            { status: 200 }
        );
    } catch (error) {
        console.error("Forgot Password Error:", error);
        return NextResponse.json(
            { message: "Something went wrong" },
            { status: 500 }
        );
    }
}
