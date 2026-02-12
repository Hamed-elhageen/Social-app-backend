// first , take care of a very importan thing , in some enpoints , in the logic of the comment you will need the postId so the path now will be like that     ,, in some endpoints you will access the comment from its parent(post)
//http://localhost:3200/post/:postId/comment
//so what we need to do is two things :
//1- in postRouter tell him if there is path like "post/:postId/comment" go to comment router             postRouter.use("/:postId/comment",commentrouter)
//2- in comment router to access postId which is comming in params from another router you must make         const commentRouter= Router({mergeParams:true})
import { Router } from "express";
import isAuthinticated from "../../Middleware/authentication.middleware.js";
import isAuthorized from "../../Middleware/authorization.middleware.js";
import { roles } from './../../DB/models/user.model.js';
import { cloudUpload } from "../../Utils/file upload/cloudinary_upload.js";
import validation from "../../Middleware/validation.middleware.js";
import asyncHandler from "../../Utils/error handling/asyncHandler.js";
import * as commentSchemas from './comment.validation.js'
import * as commentService from './comment.service.js'

const commentRouter=Router({mergeParams:true})


//create comment          post/:postId/comment                           from post controller
commentRouter.post("/",                                                                                                                                         //here we will need the post to put the comment in that post  so in post man you will do           post/:postId/comment        and i handled this in post router if he saw this path to come to comment router
    isAuthinticated,
    isAuthorized([roles.user]),
    cloudUpload().single("image"),                                                                                                                          //take care here , as we did the field that willt take the image with image and we determined the field name in validation  in singelFileobj in validation middleware , go there and you will understand , they must be the same ==>now you have the file in req.file
    validation(commentSchemas.createCommentSchema),
    asyncHandler(commentService.createComment)
)


//update comment        comment/:commentId                           from comment router
commentRouter.patch("/:commentId",                                                                                                                //here we wont use the post , we want only the specific comment  . so comment/:commentId will go here           comment/:commentId
    isAuthinticated,
    isAuthorized([roles.user]),
    cloudUpload().single("image"),                                                                                                                          //take care here , as we did the field that willt take the image with image and we determined the field name in validation  in singleFileobj in validation middleware , go there and you will understand , they must be the same ==>now you have the file in req.file
    validation(commentSchemas.updateCommentSchema),
    asyncHandler(commentService.updateComment)
)


//delete comment          comment/:commentId                           from comment router
commentRouter.delete("/:commentId",
    isAuthinticated,
    isAuthorized([roles.user,roles.admin]),
    validation(commentSchemas.deleteCommentSchema),
    asyncHandler(commentService.deleteComment)  //soft delet  
)


//get all comments for post    post/:postId/comment/               from post router  (post controller)          
commentRouter.get("/",                                                                                                                                       //we get all comments for a specific post , so  we will need the post here
    isAuthinticated,
    isAuthorized([roles.user]),
    validation(commentSchemas.getAllCommentsSchema),
    asyncHandler(commentService.getAllCommentsForPost)
)


//like unlike comment       comment/like_unlike/:commentId   from comment router
commentRouter.patch("/like_unlike/:commentId",                                                                                            // patch on the comment to add likes to it  (add user in likes (objectid))
    isAuthinticated,
    isAuthorized([roles.user]),
    validation(commentSchemas.likeUnlikeCommentSchema),
    asyncHandler(commentService.likeUnlikeComment)
)


//add reply on comment    comment/:commentId                     from comment router                                           the reply will be a normal comment with additional field called parent comment , which is replied on                comment/:commentId       in the path we will take  the comment that i will make reply on , i will add now parentComment in comment.model.js but it is not required because there are comments which is normal and it is not a reply and has no parent comment , you wont need the postId here , since you will add the post of the reply as comment.post
commentRouter.post("/:commentId",
    isAuthinticated,
    isAuthorized([roles.user]),
    cloudUpload().single("image"),    
    validation(commentSchemas.addReplySchema),
    asyncHandler(commentService.addReply)
)


//delete comment           /hardDelete/:commentId                        from comment router
commentRouter.delete("/hardDelete/:commentId",                                                                                          //delete comment with all its replies using deleteOne hook
    isAuthinticated,
    isAuthorized([roles.user,roles.admin]),
    validation(commentSchemas.hardDeleteCommentSchema),
    asyncHandler(commentService.hardDeleteComment)
)


export default commentRouter;