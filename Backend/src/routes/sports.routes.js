import { Router } from "express";
import logInAuth from "../middleware/logInAuth.middleware.js";
import { createSport, deactivateSport, getAllSports, getSportById, getSportBySlug } from "../controllers/sports.controllers.js";
import { isAdmin } from "../middleware/isAdmin.middleware.js";


const sportRouter = Router();

sportRouter.post("/", logInAuth, isAdmin, createSport);

// sportRouter.put("/:id", logInAuth, updateSport);

sportRouter.get("/all-sports", getAllSports);
sportRouter.get("/:slug", getSportBySlug);
sportRouter.get("/get/:id", logInAuth, isAdmin, getSportById);
sportRouter.delete("/:id", logInAuth, isAdmin, deactivateSport);

export default sportRouter;
