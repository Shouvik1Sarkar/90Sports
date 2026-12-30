import { Router } from "express";
import logInAuth from "../middleware/logInAuth.middleware.js";
import { createSport, deactivateSport, getAllSports, getSportById, getSportBySlug, updateSport } from "../controllers/sports.controllers.js";
import { isAdmin } from "../middleware/isAdmin.middleware.js";


const sportRouter = Router();

sportRouter.post("/create", logInAuth, isAdmin, createSport);

sportRouter.put("/:id", logInAuth, isAdmin, updateSport);

sportRouter.get("/all-sports", getAllSports);
sportRouter.get("/:slug", getSportBySlug);
sportRouter.get("/id/:id", logInAuth, isAdmin, getSportById);
sportRouter.delete("/:id", logInAuth, isAdmin, deactivateSport);

export default sportRouter;
