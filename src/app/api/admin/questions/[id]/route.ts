import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";

interface Params {
    params: Promise<{ id: string }>;
}

// PATCH: Update specific question
export async function PATCH(req: NextRequest, { params }: Params) {
    try {
        const authHeader = req.headers.get("authorization");
        const token = getTokenFromHeader(authHeader || undefined);
        if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload || payload.role !== "ADMIN") {
            return NextResponse.json({ error: "Admin access required" }, { status: 403 });
        }

        const { id } = await params;
        const body = await req.json();
        const { text, options, correctAnswer, points } = body;

        const question = await prisma.question.update({
            where: { id },
            data: {
                text,
                options,
                correctAnswer,
                points
            }
        });

        return NextResponse.json({ question });
    } catch (error) {
        console.error("Update question error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

// DELETE: Delete specific question
export async function DELETE(req: NextRequest, { params }: Params) {
    try {
        const authHeader = req.headers.get("authorization");
        const token = getTokenFromHeader(authHeader || undefined);
        if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload || payload.role !== "ADMIN") {
            return NextResponse.json({ error: "Admin access required" }, { status: 403 });
        }

        const { id } = await params;

        await prisma.question.delete({
            where: { id }
        });

        return NextResponse.json({ message: "Question deleted successfully" });
    } catch (error) {
        console.error("Delete question error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
