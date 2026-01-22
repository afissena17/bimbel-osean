import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";

export async function POST(req: NextRequest) {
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

        // Verify Admin role (optional but recommended)
        // const user = await prisma.user.findUnique({ where: { id: payload.userId } });
        // if (user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

        const body = await req.json();
        const { title, description, duration, category } = body;

        if (!title || !duration || !category) {
            return NextResponse.json(
                { error: "Missing required fields: title, duration, category" },
                { status: 400 }
            );
        }

        const tryout = await prisma.tryout.create({
            data: {
                title,
                description,
                duration: parseInt(duration),
                category,
                isActive: true, // Default to true
            },
        });

        return NextResponse.json({ tryout }, { status: 201 });
    } catch (error) {
        console.error("Create tryout error:", error);
        return NextResponse.json(
            { error: "Failed to create tryout" },
            { status: 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    try {
        const authHeader = req.headers.get("authorization") || undefined;
        const token = getTokenFromHeader(authHeader);
        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Allow both Admin and Verified Students to fetch
        // But for Admin panel, we might want all. For students, only active ones.
        // Let's implement generic fetch for now.

        const tryouts = await prisma.tryout.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                _count: {
                    select: { questions: true },
                },
            },
        });

        return NextResponse.json({ tryouts }, { status: 200 });
    } catch (error) {
        console.error("Fetch tryouts error:", error);
        return NextResponse.json(
            { error: "Failed to fetch tryouts" },
            { status: 500 }
        );
    }
}
