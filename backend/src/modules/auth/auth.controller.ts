import { Request, Response, NextFunction } from "express";
import { IAuthController, IAuthService, ITokenFactory, IAuthRepository } from "./auth.interface.js";
import { TUser } from "../user/user.schema.js";
import crypto from "crypto";

export class AuthController implements IAuthController {
  constructor(
    private readonly authService: IAuthService,
    private readonly authRepository: IAuthRepository,
    private readonly tokenFactory: ITokenFactory
  ) {}

  private hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }

  private async generateAndSetTokens(user: TUser, res: Response, req: Request): Promise<void> {
    const accessToken = this.tokenFactory.generateAccessToken(user);
    const refreshToken = this.tokenFactory.generateRefreshToken(user.id);
    const hashedToken = this.hashToken(refreshToken);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await this.authRepository.createRefreshToken({
      userId: user.id,
      hashedToken,
      expiresAt,
      ipAddress: req.ip,
      deviceInfo: req.headers["user-agent"],
    });

    res.cookie("access_token", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000, // 15 mins
    });

    res.cookie("refresh_token", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
  }

  googleCallback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userProfile = req.user as any;
      if (!userProfile) {
        res.redirect("http://localhost:3000/login?error=oauth_failed");
        return;
      }

      const user = await this.authService.validateOAuthLogin(userProfile, 'google');
      await this.generateAndSetTokens(user, res, req);
      
      res.redirect("http://localhost:3000/dashboard"); // Redirect to frontend
    } catch (error) {
      next(error);
    }
  };

  microsoftCallback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userProfile = req.user as any;
      if (!userProfile) {
        res.redirect("http://localhost:3000/login?error=oauth_failed");
        return;
      }

      const user = await this.authService.validateOAuthLogin(userProfile, 'microsoft');
      await this.generateAndSetTokens(user, res, req);
      
      res.redirect("http://localhost:3000/dashboard"); // Redirect to frontend
    } catch (error) {
      next(error);
    }
  };

  refreshTokens = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const refreshToken = req.cookies["refresh_token"];
      if (!refreshToken) {
        res.status(401).json({ error: "No refresh token provided" });
        return;
      }

      const tokens = await this.authService.refreshToken(refreshToken, req.ip, req.headers["user-agent"]);

      res.cookie("access_token", tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 15 * 60 * 1000, // 15 mins
      });

      res.cookie("refresh_token", tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.status(200).json({ success: true, message: "Tokens refreshed successfully" });
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const refreshToken = req.cookies["refresh_token"];
      if (refreshToken) {
        await this.authService.logout(refreshToken);
      }

      res.clearCookie("access_token");
      res.clearCookie("refresh_token");
      res.status(200).json({ success: true, message: "Logged out successfully" });
    } catch (error) {
      next(error);
    }
  };
}
