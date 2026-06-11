import { TUser } from "../user/user.schema.js";
import { TRefreshToken, TCreateRefreshToken } from "./auth.schema.js";
import { Request, Response, NextFunction } from "express";

export interface IJwtPayload {
  sub: string; // User ID
  email: string;
  role: string;
}

export interface IAuthRepository {
  createRefreshToken(data: TCreateRefreshToken): Promise<TRefreshToken>;
  findRefreshToken(token: string): Promise<TRefreshToken | null>;
  revokeRefreshToken(token: string): Promise<void>;
  revokeAllUserRefreshTokens(userId: string): Promise<void>;
}

export interface ITokenFactory {
  generateAccessToken(user: TUser): string;
  generateRefreshToken(userId: string): string;
  verifyAccessToken(token: string): IJwtPayload;
  verifyRefreshToken(token: string): { sub: string };
}

export interface IAuthService {
  validateOAuthLogin(profile: {
    id: string;
    email: string;
    name: string;
    avatar?: string | null;
  }, provider: 'google' | 'microsoft'): Promise<TUser>;
  refreshToken(token: string, ipAddress?: string, deviceInfo?: string): Promise<{ accessToken: string, refreshToken: string }>;
  logout(token: string): Promise<void>;
}

export interface IAuthController {
  googleCallback(req: Request, res: Response, next: NextFunction): Promise<void>;
  microsoftCallback(req: Request, res: Response, next: NextFunction): Promise<void>;
  refreshTokens(req: Request, res: Response, next: NextFunction): Promise<void>;
  logout(req: Request, res: Response, next: NextFunction): Promise<void>;
}
