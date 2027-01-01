import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import asyncHandler from "./utils/AsyncHandler.utils.js";
import ApiError from "./utils/ApiError.utils.js";
import ApiResponse from "./utils/ApiResponse.utils.js";

import globalError from "./middleware/globalError.middleware.js";
import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import adminRouter from "./routes/admins.routes.js";
import sportRouter from "./routes/sports.routes.js";
import articleRouter from "./routes/articles.routes.js";
import postRouter from "./routes/post.routes.js";
import commentRoutes from "./routes/comments.routes.js";
import voteRouter from "./routes/vote.routes.js";




const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));


const allowedOrigins = [
    "http://localhost:5173",
    "https://yourapp.vercel.app",
    "http://localhost:3000",
];

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}));

app.use(cookieParser());


app.get("/", asyncHandler(async (req, res) => {

    res.status(200).json(new ApiResponse(200, null, "Welcome to the Football API"));

}));



app.use("/api/v1/auth", authRouter);
app.use("/api/v1/user", userRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/sports", sportRouter);
app.use("/api/v1/articles", articleRouter);
app.use("/api/v1/posts", postRouter);
app.use("/api/v1/comment", commentRoutes);
app.use("/api/v1/vote", voteRouter);


app.use(globalError);
export default app;