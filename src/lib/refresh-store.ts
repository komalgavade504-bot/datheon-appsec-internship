
type RefreshTokenRecord = {
  userId: string;
  revoked: boolean;
};

const refreshTokens = new Map<string, RefreshTokenRecord>();

export function storeRefreshToken(
  tokenId: string,
  userId: string
) {
  refreshTokens.set(tokenId, {
    userId,
    revoked: false,
  });
}

export function consumeRefreshToken(
  tokenId: string,
  userId: string
): "valid" | "reused" | "invalid" {
  const record = refreshTokens.get(tokenId);

  if (!record) {
    return "invalid";
  }

  if (record.userId !== userId) {
    return "invalid";
  }

  if (record.revoked) {
    return "reused";
  }

  record.revoked = true;
  return "valid";
}

export function revokeUserRefreshTokens(userId: string) {
  for (const record of refreshTokens.values()) {
    if (record.userId === userId) {
      record.revoked = true;
    }
  }
}
