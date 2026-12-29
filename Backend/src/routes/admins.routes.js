import { Router } from "express";
import logInAuth from "../middleware/logInAuth.middleware.js";
import { banUnbanUser, changeUserRole, getAllUsers } from "../controllers/admin.controllers.js";

const adminRouter = Router();

adminRouter.get("/all-users", logInAuth, getAllUsers);
adminRouter.patch("/ban-unban/:userId", logInAuth, banUnbanUser);
adminRouter.patch("/change-role/:userId", logInAuth, changeUserRole);


export default adminRouter;
