/**
 * createPost
getSportPosts
getSportPostsInactive
getPostById
 */

import { Router } from "express";
import logInAuth from "../middleware/logInAuth.middleware.js";
import { isAdmin } from "../middleware/isAdmin.middleware.js";
import { activeInactivePost, createPost, getPostById, getSportPosts, getSportPostsInactive, updateContent } from "../controllers/post.controllers.js";


const postRouter = Router();

postRouter.post("/create", logInAuth, isAdmin, createPost);
postRouter.get("/sport-post", getSportPosts);
postRouter.get("/sport-post-inactive", logInAuth, isAdmin, getSportPostsInactive);
postRouter.get("/:id", getPostById);
postRouter.put("/activate-deactivate/:id", logInAuth, isAdmin, activeInactivePost);
postRouter.patch("/update-content/:id", logInAuth, isAdmin, updateContent);



export default postRouter;
