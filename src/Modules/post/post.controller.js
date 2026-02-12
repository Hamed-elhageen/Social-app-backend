import { Router } from "express";
import isAuthinticated from "../../Middleware/authentication.middleware.js";
import isAuthorized from "../../Middleware/authorization.middleware.js";
import { roles } from "../../DB/models/user.model.js";
import { cloudUpload } from "../../Utils/file upload/cloudinary_upload.js";
import validation from "../../Middleware/validation.middleware.js";
import * as postSchemas from './post.validation.js'
import * as postService from './post.service.js'
import asyncHandler from "../../Utils/error handling/asyncHandler.js";
import commentRouter from "../comment/comment.controller.js";


let postRouter=Router();
postRouter.use("/:postId/comment",commentRouter)                                                                                      //any request that come to postRouter and have after it postId and after it comment  post/:postId/comment  ==>go to comment router

//create post 
postRouter.post("/",
    isAuthinticated,
    isAuthorized([roles.user]),
    cloudUpload().array("images"),                                                                                                                //take care of a very importan thing , which is we put the file upload using multer before validation since multer will make parsing to the fromdata before it goes to validation , if we didnt user multer here , the validation wont know req.body , since it hasnet been parsed****and by this when using .array now there is req.files added for the files added , so will get files first and after that make validation on it .and take care to put the images if postman with fieldname =images
    validation(postSchemas.createPostSchema),
    asyncHandler(postService.createPost)
)


//update post 
postRouter.patch("/:id",
    isAuthinticated,
    isAuthorized([roles.user]),
    cloudUpload().array("images"),                                                                                                         //take care of a very importan thing , which is we put the file upload using multer before validation since multer will make parsing to the fromdata before it goes to validation , if we didnt user multer here , the validation wont know req.body , since it hasnet been parsed****and by this when using .array now there is req.files added for the files added
    validation(postSchemas.updatePostSchema),
    asyncHandler(postService.updatePost)
)


//delete post soft delete (isDeleted =true)
postRouter.delete("/:id",
    isAuthinticated,
    isAuthorized([roles.user,roles.admin]),
    validation(postSchemas.deletePostSchema),
    asyncHandler(postService.deletePost)
)


//restore post 
postRouter.patch("/restorePost/:id",
    isAuthinticated,
    isAuthorized([roles.user,roles.admin]),
    validation(postSchemas.restorePostSchema),
    asyncHandler(postService.restorePost)
)


//get single post
postRouter.get("/:id",
    isAuthinticated,
    isAuthorized([roles.user]),
    validation(postSchemas.getSinglePostSchema),
    asyncHandler(postService.getSingelPost)
)


//get all active posts in the two cases if you are admin and if you were user to get all your own posts
postRouter.get("/all/active",
    isAuthinticated,
    isAuthorized([roles.user,roles.admin,roles.superAdmin]),
    validation(postSchemas.getAllActivePostsSchema),
    asyncHandler(postService.getAllActivePosts)
)


//get all deleted posts in the two cases if you are admin and if you were user to get all your own posts
postRouter.get("/all/deleted",
    isAuthinticated,
    isAuthorized([roles.user,roles.admin]),
    asyncHandler(postService.getAllDeletedPosts)
)


//like , unlike post ==>add user(objectId) in likes or remove him from likes array
postRouter.patch("/like-unlike/:id",
    isAuthinticated,
    isAuthorized([roles.user]),
    validation(postSchemas.likeUnlikePostSchema),
    asyncHandler(postService.likeUnlikePost)
)


export default postRouter;