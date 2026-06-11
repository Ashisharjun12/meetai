import { Router } from "express";
import passport from "passport";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { AuthRepository } from "./auth.repository.js";
import { TokenFactory } from "./token.factory.js";
import { UserRepository } from "../user/user.repository.js";
import { _config } from "../../config/config.js";

const router = Router();

// Dependency Injection setup
const authRepository = new AuthRepository();
const userRepository = new UserRepository();
const tokenFactory = new TokenFactory();
const authService = new AuthService(authRepository, userRepository, tokenFactory);
const authController = new AuthController(authService, authRepository, tokenFactory);

// Google OAuth routes
router.get("/google", 
    passport.authenticate('google', { 
        scope: ['profile', 'email'], 
        session: false 
    }
)
);
router.get("/google/callback", 
    passport.authenticate('google', {
        session: false,
        failureRedirect: `${_config.CLIENT_URL}/login?error=oauth_failed`
    }), 
    authController.googleCallback
);  

// Microsoft OAuth routes
router.get("/microsoft", 
    passport.authenticate('microsoft', {
        session: false
    }
));
router.get("/microsoft/callback", 
    passport.authenticate('microsoft', {
        session: false,
        failureRedirect: `${_config.CLIENT_URL}/login?error=oauth_failed`
    }), 
    authController.microsoftCallback
);

// Token management routes
router.post("/refresh", authController.refreshTokens);
router.post("/logout", authController.logout);

export default router;
