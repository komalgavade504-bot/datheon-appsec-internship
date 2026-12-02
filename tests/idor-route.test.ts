
import { describe, it, expect } from "vitest";
import { SignJWT } from "jose";
import { NextRequest } from "next/server";
import { GET } from "../app/api/users/[id]/route";
import { createToken } from "../src/lib/auth";

// Test-only secret. Never use your real JWT secret here.
process.env.JWT_SECRET ??= "test-only-secret-for-id-or-tests-123456789";

async function callRoute(recordId: string, token?: string) {
  const request = new NextRequest(
    `http://localhost/api/users/${recordId}`,
    {
      method: "GET",
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
    }
  );

  return GET(request, {
    params: Promise.resolve({ id: recordId }),
  });
}

async function createExpiredToken() {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("user-a")
    .setIssuedAt()
    .setExpirationTime("0s")
    .sign(
      new TextEncoder().encode(process.env.JWT_SECRET!)
    );
}

describe("GET /api/users/[id] - BOLA/IDOR protection", () => {
  it("returns 401 when no token is provided", async () => {
    const response = await callRoute("101");
    expect(response.status).toBe(401);
  });

  it("returns 401 when an invalid token is provided", async () => {
    const response = await callRoute("101", "invalid-token");
    expect(response.status).toBe(401);
  });

  it("returns 401 when an expired token is provided", async () => {
    const expiredToken = await createExpiredToken();
    const response = await callRoute("101", expiredToken);
    expect(response.status).toBe(401);
  });

  it("allows a user to access their own record", async () => {
    const token = await createToken("user-a");
    const response = await callRoute("101", token);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.student.name).toBe("Komal");
  });

  it("blocks a user from accessing another user's record", async () => {
    const token = await createToken("user-a");
    const response = await callRoute("102", token);

    expect(response.status).toBe(404);
  });

  it("returns 404 when the requested record does not exist", async () => {
    const token = await createToken("user-a");
    const response = await callRoute("999", token);

    expect(response.status).toBe(404);
  });

  it("allows the second user to access their own record", async () => {
    const token = await createToken("user-b");
    const response = await callRoute("102", token);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.student.name).toBe("Rahul");
  });
});
