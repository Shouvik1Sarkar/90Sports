import { Router } from "express";
import { changePassword, forgotPassword, logIn, logout, registerUser, resend_verification_mail, resetPassword, verify_email, validateForgottenPassword } from "../controllers/auth.controllers.js";
import logInAuth from "../middleware/logInAuth.middleware.js";
import { uploadImage } from "../middleware/multer.middleware.js";

const authRouter = Router();

authRouter.post("/register", uploadImage("avatar"), registerUser);
authRouter.post("/verify-email", verify_email);
authRouter.post("/resend-verification-mail", resend_verification_mail);
authRouter.post("/log-in", logIn);
authRouter.post("/log-out", logInAuth, logout);

authRouter.post("/forgot-password", forgotPassword);
authRouter.post("/validate-forgotten-otp", validateForgottenPassword);
authRouter.post("/reset-password", resetPassword);

authRouter.post("/change-password", logInAuth, changePassword);

export default authRouter;
