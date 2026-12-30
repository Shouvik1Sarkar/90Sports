


import { Router } from "express";
import logInAuth from "../middleware/logInAuth.middleware.js";
import { activateDeactivateArticle, createArticle, getAllArticlesOfMine, getAllDraftArticles, getArticleById, getArticleBySlug, getArticles, publishUnPublishArticle, updateArticle } from "../controllers/article.controllers.js";
import { isAdmin } from "../middleware/isAdmin.middleware.js";


const articleRouter = Router();

// create articles
articleRouter.post("/create", logInAuth, isAdmin, createArticle);

// get articles
articleRouter.get("/get-articles", getArticles);
articleRouter.get("/article/:slug", getArticleBySlug);
articleRouter.get("/get/:id", logInAuth, isAdmin, getArticleById);
articleRouter.get("/draft-articles", logInAuth, isAdmin, getAllDraftArticles);
articleRouter.get("/my-articles", logInAuth, isAdmin, getAllArticlesOfMine);

// update articles
articleRouter.put("/update-article/:id", logInAuth, updateArticle);

// activate deactivate articles
articleRouter.put("/activate-deactivate/:id", logInAuth, isAdmin, activateDeactivateArticle);

// publish unpublish articles
articleRouter.put("/publish-unpublish/:id", logInAuth, isAdmin, publishUnPublishArticle);



export default articleRouter;
