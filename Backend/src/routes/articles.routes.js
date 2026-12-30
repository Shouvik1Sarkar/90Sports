


import { Router } from "express";
import logInAuth from "../middleware/logInAuth.middleware.js";
import { activateDeactivateArticle, createArticle, getArticleBySlug, getArticles, updateArticle } from "../controllers/article.controllers.js";
import { isAdmin } from "../middleware/isAdmin.middleware.js";


const articleRouter = Router();

articleRouter.post("/create", logInAuth, isAdmin, createArticle);
articleRouter.get("/get-articles", getArticles);
articleRouter.get("/article/:slug", getArticleBySlug);
articleRouter.put("/update-article/:id", logInAuth, updateArticle);
articleRouter.put("/activate-deactivate/:id", logInAuth, isAdmin, activateDeactivateArticle);



export default articleRouter;
