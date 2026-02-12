import { Router } from "express";
import * as authService from './auth.service.js'
import validation from "../../Middleware/validation.middleware.js";
import * as authSchemas from './auth.validation.js'
import asyncHandler from "../../Utils/error handling/asyncHandler.js";
const authRouter=Router();
authRouter.post("/register",validation(authSchemas.registerSchema),asyncHandler(authService.register))
authRouter.post("/verifyRegister",validation(authSchemas.verifyRegisterSchema),asyncHandler(authService.verifyRegister))
authRouter.post("/login",validation(authSchemas.loginSchema),asyncHandler(authService.login))
authRouter.post("/forgetPassword",validation(authSchemas.forgetPasswordSchema),asyncHandler(authService.forgetPassword))
authRouter.post("/resetPassword",validation(authSchemas.resetPasswordSchema),asyncHandler(authService.resetPassword))
authRouter.post("/refreshToken",validation(authSchemas.refreshTokenSchema),asyncHandler(authService.refreshToken))

export default authRouter;