import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";

// DELETE: Delete a material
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

        await prisma.studentMaterial.delete({
            where: { id },
        });

        return NextResponse.json({ message: "Material deleted successfully" });
    } catch (error) {
        console.error("Delete material error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}

// PATCH: Update a material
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
        const { title, materialType, fileUrl, description, bimbelPackageId } = body;

        const updated = await prisma.studentMaterial.update({
            where: { id },
            data: {
                title,
                materialType,
                fileUrl,
                description,
                bimbelPackageId
            }
        });

        return NextResponse.json({ message: "Material updated successfully", material: updated });
    } catch (error) {
        console.error("Update material error:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
