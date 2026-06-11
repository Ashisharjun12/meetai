import DbFactory from "../../adapter/database/db.factory.js";
import { refreshTokens, TRefreshToken, TCreateRefreshToken } from "./auth.schema.js";
import { IAuthRepository } from "./auth.interface.js";
import { eq, and } from "drizzle-orm";

const db = DbFactory.getPostgres().db;

export class AuthRepository implements IAuthRepository {
  // create refresh token
  async createRefreshToken(data: TCreateRefreshToken): Promise<TRefreshToken> {
    const result = await db.insert(refreshTokens).values(data).returning();
    return result[0];
  }

  // find refresh token
  async findRefreshToken(token: string): Promise<TRefreshToken | null> {
    const result = await db
      .select()
      .from(refreshTokens)
      .where(and(eq(refreshTokens.hashedToken, token), eq(refreshTokens.isRevoked, false)))
      .limit(1);
    
    return result[0] || null;
  }

  // revoke refresh token
  async revokeRefreshToken(token: string): Promise<void> {
    await db
      .update(refreshTokens)
      .set({ isRevoked: true })
      .where(eq(refreshTokens.hashedToken, token));
  }

  // revoke all user refresh tokens
  async revokeAllUserRefreshTokens(userId: string): Promise<void> {
    await db
      .update(refreshTokens)
      .set({ isRevoked: true })
      .where(eq(refreshTokens.userId, userId));
  }
}
