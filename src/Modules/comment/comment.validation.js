import joi from 'joi'
import { singleFileObj, isValidObjectId } from '../../Middleware/validation.middleware.js'

export const createCommentSchema = joi.object({
    postId:joi.string().custom(isValidObjectId).required(),
    text:joi.string().min(1),
    file:joi.object(singleFileObj)
}).or("text","file")


//take care , here we wont need post id , we will update a specific comment , and if you want to check on the post with postId , you can access it from comment.post , chekc if the post is found or not 
export const updateCommentSchema = joi.object({
    commentId:joi.string().custom(isValidObjectId).required(),
    text:joi.string().min(1),
    file:joi.object(singleFileObj)
}).or("text","file")


//take care , here also we wont need post id , we will delete a specific comment , and if you want to check on the post with postId , you can access it from comment.post
export const deleteCommentSchema = joi.object({
    commentId:joi.string().custom(isValidObjectId).required(),
})


//this is getall comments for a specific post , so we will need the postId
export const getAllCommentsSchema = joi.object({
    postId:joi.string().custom(isValidObjectId).required(),
})


//here only we need the comment to add user to its likes array 
export const likeUnlikeCommentSchema = joi.object({
    commentId:joi.string().custom(isValidObjectId).required(),
})


//here you will need the post also , sine the reply is a comment also and need post field to be added in 
export const addReplySchema = joi.object({
    commentId:joi.string().custom(isValidObjectId).required(),
    text:joi.string().min(1),
    file:joi.object(singleFileObj)
}).or("text","file")




//hard delete comment
export const hardDeleteCommentSchema = joi.object({
    commentId:joi.string().custom(isValidObjectId).required(),
})