import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";
import { hashPassword } from "@/lib/password";
import { z } from "zod";

const createAdminSchema = z.object({
    name: z.string().min(3, "Nama minimal 3 karakter"),
    email: z.string().email("Email tidak valid"),
    password: z.string().min(6, "Password minimal 6 karakter"),
});

export async function POST(req: NextRequest) {
    try {
        // 1. Verify Auth & Admin Role
        const authHeader = req.headers.get("authorization");
        const token = getTokenFromHeader(authHeader || undefined);

        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload || payload.role !== "ADMIN") {
            return NextResponse.json({ error: "Forbidden: Admin access only" }, { status: 403 });
        }

        // 2. Parse & Validate Body
        const body = await req.json();
        const validation = createAdminSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { errors: validation.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        const { name, email, password } = validation.data;

        // 3. Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: "Email sudah terdaftar" },
                { status: 400 }
            );
        }

        // 4. Create New Admin
        const hashedPassword = await hashPassword(password);
        const newAdmin = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: "ADMIN",
            },
        });

        return NextResponse.json(
            {
                message: "Admin berhasil dibuat",
                user: {
                    id: newAdmin.id,
                    name: newAdmin.name,
                    email: newAdmin.email,
                    role: newAdmin.role,
                },
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Create Admin Error:", error);
        return NextResponse.json(
            { error: "Terjadi kesalahan internal server" },
            { status: 500 }
        );
    }
}
