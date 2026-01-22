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

        // Check if result exists
        const result = await prisma.assessmentResult.findFirst({
            where: {
                userId: payload.userId,
                tryoutId: id,
            },
            include: {
                tryout: {
                    select: { title: true }
                }
            }
        });

        if (!result) {
            return NextResponse.json({ error: "No result found" }, { status: 404 });
        }

        // Since user has submitted, we can reveal the questions AND correct answers
        const questions = await prisma.question.findMany({
            where: { tryoutId: id },
            orderBy: { createdAt: "asc" },
        });

        return NextResponse.json({
            score: result.score,
            answers: result.answers, // The user's submitted answers
            questions: questions,
            tryout: result.tryout
        }, { status: 200 });

    } catch (error) {
        console.error("Fetch result error:", error);
        return NextResponse.json(
            { error: "Failed to fetch result" },
            { status: 500 }
        );
    }
}
