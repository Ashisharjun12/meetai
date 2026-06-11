import jwt from "jsonwebtoken";
import { _config } from "../../config/config.js";
import { ITokenFactory, IJwtPayload } from "./auth.interface.js";
import { TUser } from "../user/user.schema.js";
import { ApiError } from "../../shared/errors/apiError.js";

export class TokenFactory implements ITokenFactory {
  generateAccessToken(user: TUser): string {
    const payload: IJwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return jwt.sign(payload, _config.JWT_SECRET!, {
      expiresIn: (_config.JWT_EXPIRES_IN || "15m") as any,
    });
  }

  generateRefreshToken(userId: string): string {
    return jwt.sign({ sub: userId }, _config.REFRESH_SECRET!, {
      expiresIn: (_config.REFRESH_EXPIRES_IN || "7d") as any,
    });
  }

  verifyAccessToken(token: string): IJwtPayload {
    try {
      return jwt.verify(token, _config.JWT_SECRET!) as IJwtPayload;
    } catch (error) {
      throw ApiError.unauthorized("Invalid access token");
    }
  }

  verifyRefreshToken(token: string): { sub: string } {
    try {
      return jwt.verify(token, _config.REFRESH_SECRET!) as { sub: string };
    } catch (error) {
      throw ApiError.unauthorized("Invalid refresh token");
    }
  }
}
