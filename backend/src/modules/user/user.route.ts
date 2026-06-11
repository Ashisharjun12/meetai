import { Router } from "express";
import { UserRepository } from "./user.repository.js";
import { UserService } from "./user.service.js";
import { UserController } from "./user.controller.js";


const router = Router();

const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);


// profile routes
router.get("/profile", userController.getProfile);
router.patch("/profile", userController.updateProfile);
router.delete("/me", userController.deleteAccount);
router.get("/search", userController.searchUsers);

// admin routes
// In the future: Add customRole(ROLES.ADMIN) middleware here
router.patch("/role", userController.changeRole);

export default router;
