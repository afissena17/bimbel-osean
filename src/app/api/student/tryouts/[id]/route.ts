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

        const tryout = await prisma.tryout.findUnique({
            where: { id: id },
            include: {
                _count: {
                    select: { questions: true },
                },
            },
        });

        if (!tryout) {
            return NextResponse.json({ error: "Tryout not found" }, { status: 404 });
        }

        // Check if user has taken it
        const result = await prisma.assessmentResult.findFirst({
            where: {
                userId: payload.userId,
                tryoutId: tryout.id,
            },
        });

        return NextResponse.json({
            tryout: {
                ...tryout,
                hasTaken: !!result,
                score: result?.score,
            },
        });
    } catch (error) {
        console.error("Fetch tryout detail error:", error);
        return NextResponse.json(
            { error: "Failed to fetch tryout details" },
            { status: 500 }
        );
    }
}
