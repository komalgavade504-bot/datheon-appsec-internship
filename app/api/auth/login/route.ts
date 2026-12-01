
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";

import {
  createRefreshToken,
  createToken,
  verifyRefreshToken,
} from "../../../../src/lib/auth";

import { demoUsers } from "../../../../src/lib/demo-data";
import { storeRefreshToken } from "../../../../src/lib/refresh-store";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  let body: unknown;

  // Parse JSON request
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid JSON request body" },
      { status: 400 }
    );
  }

  try {
    // Validate input
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Valid email and password are required" },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    // Find user
    const user = demoUsers.find(
      (candidate) => candidate.email === email
    );

    // Verify password
    if (
      !user ||
      !user.passwordHash ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Generate access and refresh tokens
    const accessToken = await createToken(user.id);
    const refreshToken = await createRefreshToken(user.id);

    // Verify and register the refresh token
    const refreshPayload = await verifyRefreshToken(refreshToken);

    if (!refreshPayload) {
      throw new Error("Unable to verify newly created refresh token");
    }

    storeRefreshToken(refreshPayload.tokenId, user.id);

    const secure = process.env.NODE_ENV === "production";

    // Create response
    const response = NextResponse.json(
      {
        message: "Login successful",
        user: {
          id: user.id,
          email: user.email,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );

    // Set HTTP-only access cookie
    response.cookies.set("session", accessToken, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 15 * 60,
    });

    // Set HTTP-only refresh cookie
    response.cookies.set("refresh", refreshToken, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json(
      { message: "Unable to log in" },
      { status: 500 }
    );
  }
}
