import joi from 'joi'
import {  isValidObjectId, singleFileObj } from '../../Middleware/validation.middleware.js';

export const updateProfileSchema=joi.object({
    userName:joi.string().min(2).max(20),
}
).required()
//in update profile schema you must send an object (that' required ) , but things inside this object are not required , you may update your phone only and never send userName here for examble and so on


export const changePasswordSchema=joi.object({
    oldPassword:joi.string().min(8).required(),
    newPassword:joi.string().min(8).not(joi.ref("oldPassword")).required(),
    confirmPassword:joi.string().min(8).valid(joi.ref("newPassword")).required(),
    //here i make validations before going to logic , is that new password should't be like old passsword and password confirmation should be the same password
    }
).required();


export const activateAcountRequestSchema=joi.object({
    email:joi.string().email().required()
}
)

export const updateEmailSchema=joi.object({
    password:joi.string().min(8).required(),
    newEmail:joi.string().required()
    }
).required();

export const addProfilePictureSchema=joi.object({
    file:joi.object(singleFileObj)                                                                                                         //take care here , the front will pass a file with details=>(singleFileObj) in a fieldname = image in postman and the another 7 details
})

export const sendFriendRequestSchema=joi.object({
    friendId:joi.string().custom(isValidObjectId)
}).required()


export const acceptFriendRequestSchema=joi.object({
    friendId:joi.string().custom(isValidObjectId)
}).required()