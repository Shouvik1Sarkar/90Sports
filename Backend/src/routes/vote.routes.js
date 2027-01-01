import { Router } from "express";
import logInAuth from "../middleware/logInAuth.middleware.js";
import { votePost } from "../controllers/vote.controllers.js";

const voteRouter = Router();

voteRouter.put("/vote-post/:post_id", logInAuth, votePost);


export default voteRouter;
