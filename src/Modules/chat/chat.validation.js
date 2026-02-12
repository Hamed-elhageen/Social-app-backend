import { isValidObjectId } from "../../Middleware/validation.middleware.js";
import joi from 'joi'


export const getChatSchema=joi.object({
    friendId:joi.string().custom(isValidObjectId)
}).required()



export const sendMessageSchema=joi.object({
    friendId:joi.string().custom(isValidObjectId),
    messageContent:joi.string().required()
}).required()