
import { NextRequest, NextResponse } from "next/server";

import { verifyToken } from "../../../../src/lib/auth";
import { studentRecords } from "../../../../src/lib/demo-data";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authorization = request.headers.get("authorization");
    const bearerToken = authorization?.startsWith("Bearer ")
      ? authorization.slice("Bearer ".length)
      : null;

    const cookieToken = request.cookies.get("session")?.value;
    const token = bearerToken ?? cookieToken;

    if (!token) {
      return NextResponse.json(
        { message: "Authentication required" },
        { status: 401 }
      );
    }

    const userId = await verifyToken(token);

    if (!userId) {
      return NextResponse.json(
        { message: "Invalid or expired session" },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const student = studentRecords.find(
      (record) => record.id === id && record.ownerId === userId
    );

    if (!student) {
      return NextResponse.json(
        { message: "Student record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { student },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
