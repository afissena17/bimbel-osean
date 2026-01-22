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

        const tryoutId = id;
        const body = await req.json();
        const { text, options, correctAnswer, points } = body;

        if (!text || !options || !correctAnswer) {
            return NextResponse.json(
                { error: "Missing required fields: text, options, correctAnswer" },
                { status: 400 }
            );
        }

        // Ensure options is an array
        if (!Array.isArray(options) || options.length < 2) {
            return NextResponse.json(
                { error: "Options must be an array with at least 2 choices" },
                { status: 400 }
            );
        }

        const question = await prisma.question.create({
            data: {
                tryoutId,
                text,
                options, // Prisma handles JSON automatically
                correctAnswer,
                points: points || 5, // Default 5 points
            },
        });

        return NextResponse.json({ question }, { status: 201 });
    } catch (error) {
        console.error("Create question error:", error);
        return NextResponse.json(
            { error: "Failed to create question" },
            { status: 500 }
        );
    }
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const authHeader = req.headers.get("authorization");
        const token = getTokenFromHeader(authHeader);
        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const tryoutId = id;

        const questions = await prisma.question.findMany({
            where: { tryoutId },
            orderBy: { createdAt: "asc" },
        });

        return NextResponse.json({ questions }, { status: 200 });
    } catch (error) {
        console.error("Fetch questions error:", error);
        return NextResponse.json(
            { error: "Failed to fetch questions" },
            { status: 500 }
        );
    }
}
