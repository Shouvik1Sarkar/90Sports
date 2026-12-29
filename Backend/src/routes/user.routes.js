import { Router } from "express";
import logInAuth from "../middleware/logInAuth.middleware.js";
import { deleteMyAccount, getMe, updateProfile } from "../controllers/user.controllers.js";

const userRouter = Router();

userRouter.get("/me", logInAuth, getMe);
userRouter.patch("/update-profile", logInAuth, updateProfile);
userRouter.delete("/delete-account", logInAuth, deleteMyAccount);


export default userRouter;
