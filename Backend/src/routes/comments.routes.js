/**
 * createPost
getSportPosts
getSportPostsInactive
getPostById
 */

import { Router } from "express";
import logInAuth from "../middleware/logInAuth.middleware.js";
import { isAdmin } from "../middleware/isAdmin.middleware.js";
import { createComment, deleteComment, editComment, getAllComments, getAllReplyComments } from "../controllers/comments.controllers.js";
import { updateAvatar } from "../controllers/user.controllers.js";
import { uploadImage } from "../middleware/multer.middleware.js";


const commentRoutes = Router();

commentRoutes.post("/create/:post_id", logInAuth, createComment);
commentRoutes.post("/create/:post_id/:parent_comment_id", logInAuth, createComment);
commentRoutes.get("/all-comments/:post_id", getAllComments);
commentRoutes.delete("/delete-comments/:post_id/:comment_id", logInAuth, deleteComment);
commentRoutes.patch("/edit-comment/:post_id/:comment_id", logInAuth, editComment);
commentRoutes.get("/replies/:post_id/:parent_comment_id", getAllReplyComments);



export default commentRoutes;
