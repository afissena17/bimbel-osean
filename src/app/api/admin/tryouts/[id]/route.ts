import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";

interface Params {
    params: Promise<{ id: string }>;
}

// Get single tryout details (Admin)
export async function GET(req: NextRequest, { params }: Params) {
    try {
        const authHeader = req.headers.get("authorization");
        const token = getTokenFromHeader(authHeader || undefined);
        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const payload = verifyToken(token);
        // Allow Admin or Verified Student (if needed, but this is admin route so restrict to admin usually)
        // However, if we want to share logic, we can allow both. But let's restrict to Admin for this specific route 
        // as students use /api/student/tryouts/[id]
        if (!payload || payload.role !== "ADMIN") {
            return NextResponse.json({ error: "Admin access required" }, { status: 403 });
        }

        const { id } = await params;

        const tryout = await prisma.tryout.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { questions: true },
                },
            },
        });

        if (!tryout) {
            return NextResponse.json({ error: "Tryout not found" }, { status: 404 });
        }

        return NextResponse.json({ tryout }, { status: 200 });

    } catch (error) {
        console.error("Get tryout error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}

// Update tryout (Admin)
export async function PATCH(req: NextRequest, { params }: Params) {
    try {
        const authHeader = req.headers.get("authorization");
        const token = getTokenFromHeader(authHeader || undefined);
        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload || payload.role !== "ADMIN") {
            return NextResponse.json({ error: "Admin access required" }, { status: 403 });
        }

        const { id } = await params;
        const body = await req.json();
        const { title, description, duration, category, isActive } = body;

        // Validation could be added here

        const tryout = await prisma.tryout.update({
            where: { id },
            data: {
                title,
                description,
                duration: duration ? parseInt(duration) : undefined,
                category,
                isActive
            },
        });

        return NextResponse.json({ tryout }, { status: 200 });

    } catch (error) {
        console.error("Update tryout error:", error);
        return NextResponse.json(
            { error: "Failed to update tryout" },
            { status: 500 }
        );
    }
}

// Delete tryout (Admin)
export async function DELETE(req: NextRequest, { params }: Params) {
    try {
        const authHeader = req.headers.get("authorization");
        const token = getTokenFromHeader(authHeader || undefined);
        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload || payload.role !== "ADMIN") {
            return NextResponse.json({ error: "Admin access required" }, { status: 403 });
        }

        const { id } = await params;

        await prisma.tryout.delete({
            where: { id },
        });

        return NextResponse.json({ message: "Tryout deleted successfully" }, { status: 200 });

    } catch (error) {
        console.error("Delete tryout error:", error);
        return NextResponse.json(
            { error: "Failed to delete tryout" },
            { status: 500 }
        );
    }
}
