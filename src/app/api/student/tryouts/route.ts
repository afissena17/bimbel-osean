import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";

export async function GET(req: NextRequest) {
    try {
        const authHeader = req.headers.get("authorization") || undefined;
        const token = getTokenFromHeader(authHeader);
        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload) {
            return NextResponse.json({ error: "Invalid token" }, { status: 401 });
        }

        // Only active active tryouts
        const tryouts = await prisma.tryout.findMany({
            where: { isActive: true },
            include: {
                _count: {
                    select: { questions: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });

        // Check if user has already taken these tryouts (optional, for UI "Taken" badge)
        const userResults = await prisma.assessmentResult.findMany({
            where: {
                userId: payload.userId,
                tryoutId: { in: tryouts.map(t => t.id) }
            },
            select: { tryoutId: true, score: true }
        });

        const tryoutsWithStatus = tryouts.map(t => {
            const result = userResults.find(r => r.tryoutId === t.id);
            return {
                ...t,
                hasTaken: !!result,
                score: result?.score
            };
        });

        return NextResponse.json({ tryouts: tryoutsWithStatus }, { status: 200 });

    } catch (error) {
        console.error("Fetch student tryouts error:", error);
        return NextResponse.json(
            { error: "Failed to fetch tryouts" },
            { status: 500 }
        );
    }
}
