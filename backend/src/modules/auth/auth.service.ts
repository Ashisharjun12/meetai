import { IAuthService, IAuthRepository, ITokenFactory } from "./auth.interface.js";
import { IUserRepository } from "../user/user.interface.js";
import { TUser } from "../user/user.schema.js";
import { ApiError } from "../../shared/errors/apiError.js";
import crypto from "crypto";

export class AuthService implements IAuthService {
  constructor(
    private readonly authRepository: IAuthRepository,
    private readonly userRepository: IUserRepository,
    private readonly tokenFactory: ITokenFactory
  ) {}

  private hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }

  async validateOAuthLogin(
    profile: { id: string; email: string; name: string; avatar?: string | null },
    provider: 'google' | 'microsoft'
  ): Promise<TUser> {
    
    // First, try to find user by specific provider ID
    let user = provider === 'google' 
      ? await this.userRepository.findByGoogleId(profile.id)
      : await this.userRepository.findByMicrosoftId(profile.id);

    if (user) return user;

    // Next, try to find by email
    user = await this.userRepository.findByEmail(profile.email);

    if (user) {
      // Link the new provider ID to the existing account
      const updateData: any = { version: user.version };
      if (provider === 'google' && !user.google_id) {
        // We need a custom update here if we want to add provider ids. 
        // For now, assume it's okay just to let them login, or we would need a method to specifically link accounts.
        // As a workaround we just return the user.
      }
      return user;
    }

    // Finally, create new user
    return await this.userRepository.create({
      email: profile.email,
      name: profile.name,
      google_id: provider === 'google' ? profile.id : undefined,
      microsoft_id: provider === 'microsoft' ? profile.id : undefined,
      avatarUrl: profile.avatar || null,
    });
  }

  async refreshToken(token: string, ipAddress?: string, deviceInfo?: string): Promise<{ accessToken: string; refreshToken: string; }> {
    const hashedToken = this.hashToken(token);
    const storedToken = await this.authRepository.findRefreshToken(hashedToken);

    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw ApiError.unauthorized("Invalid or expired refresh token");
    }

    const payload = this.tokenFactory.verifyRefreshToken(token);
    const user = await this.userRepository.findById(payload.sub);

    if (!user) {
      throw ApiError.unauthorized("User not found");
    }

    // Revoke the old token (Refresh Token Rotation)
    await this.authRepository.revokeRefreshToken(hashedToken);

    // Generate new tokens
    const newAccessToken = this.tokenFactory.generateAccessToken(user);
    const newRefreshToken = this.tokenFactory.generateRefreshToken(user.id);
    const newHashedToken = this.hashToken(newRefreshToken);

    // Save new refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await this.authRepository.createRefreshToken({
      userId: user.id,
      hashedToken: newHashedToken,
      expiresAt,
      ipAddress,
      deviceInfo,
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  async logout(token: string): Promise<void> {
    const hashedToken = this.hashToken(token);
    await this.authRepository.revokeRefreshToken(hashedToken);
  }
}
