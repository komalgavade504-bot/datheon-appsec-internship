
import { NextResponse } from "next/server";
import { verifyToken } from "../../../../src/lib/auth";
import { studentRecords } from "../../../../src/lib/demo-data";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // Step 1: Read the Authorization header
    const authorization = request.headers.get("authorization");

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Authentication required" },
        { status: 401 }
      );
    }

    // Step 2: Extract and verify JWT
    const token = authorization.slice(7);
    const userId = await verifyToken(token);

    if (!userId) {
      return NextResponse.json(
        { message: "Invalid or expired token" },
        { status: 401 }
      );
    }

    // Step 3: Get requested student ID
    const { id } = await context.params;

    // Step 4: Verify record ownership
    const student = studentRecords.find(
      (record) =>
        record.id === id &&
        record.ownerId === userId
    );

    if (!student) {
      return NextResponse.json(
        { message: "Student record not found" },
        { status: 404 }
      );
    }

    // Step 5: Return authorized record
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
