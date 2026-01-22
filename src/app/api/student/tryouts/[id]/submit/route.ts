import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";

export async function POST(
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

        const userId = payload.userId;
        const tryoutId = id;
        const { answers } = await req.json(); // Expected format: { questionId: selectedAnswerString, ... }

        // Check if already taken
        const existingResult = await prisma.assessmentResult.findFirst({
            where: { userId, tryoutId },
        });

        if (existingResult) {
            return NextResponse.json({ error: "You have already submitted this exam." }, { status: 400 });
        }

        // Fetch all questions with correct answers
        const questions = await prisma.question.findMany({
            where: { tryoutId },
        });

        let score = 0;
        const totalPointsFromQuestions = questions.reduce((acc, q) => acc + q.points, 0);

        // Calculate Score
        questions.forEach((question) => {
            const submittedAnswer = answers[question.id];
            if (submittedAnswer === question.correctAnswer) {
                score += question.points;
            }
        });

        // Save Result
        const assessmentResult = await prisma.assessmentResult.create({
            data: {
                userId,
                tryoutId,
                score,
                answers: answers, // Save submitted answers as JSON
            },
        });

        return NextResponse.json({
            success: true,
            score,
            totalPossibleScore: totalPointsFromQuestions,
            resultId: assessmentResult.id
        }, { status: 201 });

    } catch (error) {
        console.error("Submit exam error:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Failed to submit exam" },
            { status: 500 }
        );
    }
}
