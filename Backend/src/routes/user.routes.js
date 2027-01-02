import { Router } from "express";
import logInAuth from "../middleware/logInAuth.middleware.js";
import { deleteMyAccount, getMe, removeAvatar, updateAvatar, updateProfile } from "../controllers/user.controllers.js";
import { uploadImage } from "../middleware/multer.middleware.js";

const userRouter = Router();

userRouter.get("/me", logInAuth, getMe);
userRouter.patch("/update-profile", logInAuth, updateProfile);
userRouter.delete("/delete-account", logInAuth, deleteMyAccount);
userRouter.patch("/avatar", logInAuth, uploadImage("avatar"), updateAvatar);
userRouter.delete("/remove-avatar", logInAuth, removeAvatar);

export default userRouter;
