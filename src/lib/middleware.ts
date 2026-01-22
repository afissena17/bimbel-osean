import { NextRequest, NextResponse } from "next/server";
import { verifyToken, getTokenFromHeader } from "@/lib/jwt";

/**
 * Authentication middleware
 * Verifies JWT token and attaches user info to request
 */
export function withAuth(handler: any) {
  return async (req: NextRequest) => {
    const authHeader = req.headers.get("authorization");
    const token = getTokenFromHeader(authHeader);

    if (!token) {
      return NextResponse.json(
        { error: "Missing or invalid token" },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 }
      );
    }

    // Attach user info to request
    (req as any).user = payload;

    return handler(req);
  };
}

/**
 * Admin-only middleware
 */
export function withAdminAuth(handler: any) {
  return withAuth(async (req: NextRequest) => {
    const user = (req as any).user;

    if (user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    return handler(req);
  });
}
