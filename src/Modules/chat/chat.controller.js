import { Router } from "express";
import isAuthinticated from "../../Middleware/authentication.middleware.js";
import isAuthorized from "../../Middleware/authorization.middleware.js";
import asyncHandler from "../../Utils/error handling/asyncHandler.js";
import validation from "../../Middleware/validation.middleware.js";
import * as chatSchemas from './chat.validation.js'
import * as chatService from "./chat.service.js"
import { roles } from "../../DB/models/user.model.js";

const chatRouter=Router();

//get chat between you and friend
chatRouter.get("/:friendId",
    isAuthinticated,
    isAuthorized([roles.user]),
    validation(chatSchemas.getChatSchema),
    asyncHandler(chatService.getChat)
)



//send message to a friend
chatRouter.post("/:friendId",
    isAuthinticated,
    isAuthorized([roles.user]),
    validation(chatSchemas.sendMessageSchema),
    asyncHandler(chatService.sendMessage)
)

export default chatRouter;