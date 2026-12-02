
import { NextRequest, NextResponse } from "next/server";
import { verifyRefreshToken } from "../../../../src/lib/auth";
import { revokeUserRefreshTokens } from "../../../../src/lib/refresh-store";

export async function POST(request: NextRequest) {
  const refreshToken = request.cookies.get("refresh")?.value;

  if (refreshToken) {
    const payload = await verifyRefreshToken(refreshToken);

    if (payload) {
      revokeUserRefreshTokens(payload.userId);
    }
  }

  const response = NextResponse.json(
    { message: "Logout successful" },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };

  response.cookies.set("session", "", cookieOptions);
  response.cookies.set("refresh", "", cookieOptions);

  return response;
}
