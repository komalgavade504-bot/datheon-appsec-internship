
import { SignJWT, jwtVerify } from "jose";
import { randomUUID } from "crypto";

function getSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return new TextEncoder().encode(secret);
}

// Create short-lived access token
export async function createToken(userId: string) {
  return new SignJWT({ type: "access" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(getSecret());
}

// Create refresh token with a unique ID
export async function createRefreshToken(userId: string) {
  return new SignJWT({ type: "refresh" })
    .setProtectedHeader({ alg: "HS256" })
    .setJti(randomUUID())
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

// Verify access token
export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
    });

    if (payload.type !== "access") {
      return null;
    }

    return payload.sub ?? null;
  } catch {
    return null;
  }
}

// Verify refresh token and return its unique ID
export async function verifyRefreshToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
    });

    if (
      payload.type !== "refresh" ||
      !payload.sub ||
      !payload.jti
    ) {
      return null;
    }

    return {
      userId: payload.sub,
      tokenId: payload.jti,
    };
  } catch {
    return null;
  }
}
