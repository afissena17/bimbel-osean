import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";

// DELETE: Delete a schedule
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const authHeader = req.headers.get("authorization");
        const token = getTokenFromHeader(authHeader || undefined);

        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload || payload.role !== "ADMIN") {
            return NextResponse.json({ error: "Admin access required" }, { status: 403 });
        }

        await prisma.classSchedule.delete({
            where: { id },
        });

        return NextResponse.json({ message: "Schedule deleted successfully" });
    } catch (error) {
        console.error("Delete schedule error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}

// PATCH: Update a schedule
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const authHeader = req.headers.get("authorization");
        const token = getTokenFromHeader(authHeader || undefined);

        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload || payload.role !== "ADMIN") {
            return NextResponse.json({ error: "Admin access required" }, { status: 403 });
        }

        const body = await req.json();
        const { title, dayOfWeek, startTime, endTime, instructor, location, bimbelPackageId } = body;

        const updated = await prisma.classSchedule.update({
            where: { id },
            data: {
                title,
                dayOfWeek,
                startTime,
                endTime,
                instructor,
                location,
                bimbelPackageId
            }
        });

        return NextResponse.json({ message: "Schedule updated successfully", schedule: updated });
    } catch (error) {
        console.error("Update schedule error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
