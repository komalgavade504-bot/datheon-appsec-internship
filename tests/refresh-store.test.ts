
import { describe, it, expect } from "vitest";

import {
  storeRefreshToken,
  consumeRefreshToken,
  revokeUserRefreshTokens,
} from "../src/lib/refresh-store";

describe("Refresh Token Security", () => {
  it("should accept a newly registered refresh token once", () => {
    const tokenId = crypto.randomUUID();
    const userId = "test-user-1";

    storeRefreshToken(tokenId, userId);

    expect(consumeRefreshToken(tokenId, userId)).toBe("valid");
  });

  it("should reject reuse of an already consumed token", () => {
    const tokenId = crypto.randomUUID();
    const userId = "test-user-2";

    storeRefreshToken(tokenId, userId);

    expect(consumeRefreshToken(tokenId, userId)).toBe("valid");
    expect(consumeRefreshToken(tokenId, userId)).toBe("reused");
  });

  it("should reject an unknown refresh token", () => {
    const tokenId = crypto.randomUUID();

    expect(
      consumeRefreshToken(tokenId, "unknown-user")
    ).toBe("invalid");
  });

  it("should reject a token belonging to another user", () => {
    const tokenId = crypto.randomUUID();

    storeRefreshToken(tokenId, "user-a");

    expect(
      consumeRefreshToken(tokenId, "user-b")
    ).toBe("invalid");
  });

  it("should revoke all registered tokens for a user", () => {
    const userId = "test-user-3";
    const firstToken = crypto.randomUUID();
    const secondToken = crypto.randomUUID();

    storeRefreshToken(firstToken, userId);
    storeRefreshToken(secondToken, userId);

    revokeUserRefreshTokens(userId);

    expect(consumeRefreshToken(firstToken, userId)).toBe("reused");
    expect(consumeRefreshToken(secondToken, userId)).toBe("reused");
  });
});
