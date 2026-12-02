
import { NextRequest, NextResponse } from "next/server";

import {
  createToken,
  createRefreshToken,
  verifyRefreshToken,
} from "../../../../src/lib/auth";

import {
  consumeRefreshToken,
  storeRefreshToken,
  revokeUserRefreshTokens,
} from "../../../../src/lib/refresh-store";

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get("refresh")?.value;

    if (!refreshToken) {
      return NextResponse.json(
        { message: "Refresh token required" },
        { status: 401 }
      );
    }

    const payload = await verifyRefreshToken(refreshToken);

    if (!payload) {
      const response = NextResponse.json(
        { message: "Invalid or expired refresh token" },
        { status: 401 }
      );

      response.cookies.delete("session");
      response.cookies.delete("refresh");

      return response;
    }

    const { userId, tokenId } = payload;

    // Consume the old refresh token exactly once
    const tokenStatus = consumeRefreshToken(tokenId, userId);

    if (tokenStatus === "reused") {
      // Reuse detected: revoke all registered tokens for this user
      revokeUserRefreshTokens(userId);

      const response = NextResponse.json(
        { message: "Refresh token reuse detected. Please log in again." },
        { status: 401 }
      );

      response.cookies.delete("session");
      response.cookies.delete("refresh");

      return response;
    }

    if (tokenStatus === "invalid") {
      const response = NextResponse.json(
        { message: "Refresh token is not recognized" },
        { status: 401 }
      );

      response.cookies.delete("session");
      response.cookies.delete("refresh");

      return response;
    }

    // Create replacement tokens
    const newAccessToken = await createToken(userId);
    const newRefreshToken = await createRefreshToken(userId);

    const newRefreshPayload = await verifyRefreshToken(newRefreshToken);

    if (!newRefreshPayload) {
      throw new Error("Unable to verify new refresh token");
    }

    // Register the replacement refresh token
    storeRefreshToken(newRefreshPayload.tokenId, userId);

    const secure = process.env.NODE_ENV === "production";

    const response = NextResponse.json(
      { message: "Session refreshed successfully" },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );

    response.cookies.set("session", newAccessToken, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 15 * 60,
    });

    response.cookies.set("refresh", newRefreshToken, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json(
      { message: "Unable to refresh session" },
      { status: 500 }
    );
  }
}
