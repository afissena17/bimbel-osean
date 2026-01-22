import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const authHeader = req.headers.get("authorization") || undefined;
        const token = getTokenFromHeader(authHeader);
        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload) {
            return NextResponse.json({ error: "Invalid token" }, { status: 401 });
        }

        // Check if user has already taken it
        const existingResult = await prisma.assessmentResult.findFirst({
            where: {
                userId: payload.userId,
                tryoutId: id,
            }
        });

        if (existingResult) {
            return NextResponse.json({ error: "Exam already taken" }, { status: 403 });
        }

        const questions = await prisma.question.findMany({
            where: { tryoutId: id },
            select: {
                id: true,
                text: true,
                options: true,
                points: true,
                // Exclude correctAnswer for security
            },
            orderBy: { createdAt: "asc" }, // Or random? Standard is usually fixed order or randomized. Let's stick to created order for now.
        });

        return NextResponse.json({ questions }, { status: 200 });
    } catch (error) {
        console.error("Fetch exam questions error:", error);
        return NextResponse.json(
            { error: "Failed to fetch questions" },
            { status: 500 }
        );
    }
}
