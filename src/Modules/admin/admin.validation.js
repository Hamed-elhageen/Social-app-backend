import joi from 'joi'
import { isValidObjectId } from '../../Middleware/validation.middleware.js'
export const changeRoleSchema=joi.object({
    userId:joi.string().custom(isValidObjectId).required(),                                        //the userId that i want to change its role
    role:joi.string().valid("admin","superAdmin")                                                   //the role that i want him to take
}).required()