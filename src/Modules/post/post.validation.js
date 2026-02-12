import joi from "joi";
import { multipleFileObj , isValidObjectId } from "../../Middleware/validation.middleware.js";


export const createPostSchema=joi.object({                                                                                      //the endpoint createPost will take from the front two things , first text and second will be file and go to the validation middleware and you will understand .. you will understand that in the first we were validating the data come in the body or params or query against the schema , now the data is files and come in req.files so we put in data variable in validation middlewat data.file and equals req.files        ,, by this the files is in data and now you can validate in agianst the schema and put the schema you want , and i told him that the file will have eight things as you see
    text:joi.string().min(3),
    file: joi.array().items(joi.object(multipleFileObj))                                                                            // here  i am validating on the comming file , it must be an object with eight fields (i put them in multiple file obj) and in it the field name that will be added in postman which is images
}).or("text","file")                                                                                                                                // one of text or images must be added in the endpoint and for the post .


export const updatePostSchema=joi.object({                            
    id:joi.string().custom(isValidObjectId),
    text:joi.string().min(3),
    file: joi.array().items(joi.object(multipleFileObj))
}).or("text","file")                                                                  


export const deletePostSchema=joi.object({                                                                                     
    id:joi.string().custom(isValidObjectId),
}).required()


export const restorePostSchema=joi.object({                     
    id:joi.string().custom(isValidObjectId),
}).required()


export const getSinglePostSchema=joi.object({                     
    id:joi.string().custom(isValidObjectId),
}).required()


export const getAllActivePostsSchema=joi.object({
    page:joi.number().min(1)
})

export const likeUnlikePostSchema=joi.object({                            
    id:joi.string().custom(isValidObjectId),
}).required()



