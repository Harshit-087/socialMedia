import express from "express"
import {commentStore,fetchingComment} from "../controllers/comment.controller.js"


const commentRouter =express.Router();


commentRouter.post("/comment",commentStore)
commentRouter.get("/allcomments",fetchingComment)




export default commentRouter;