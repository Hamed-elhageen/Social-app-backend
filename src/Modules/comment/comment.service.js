import Comment from "../../DB/models/comment.model.js";
import Post from "../../DB/models/post.model.js";
import { roles } from "../../DB/models/user.model.js";
import cloudinary from "../../Utils/file upload/cloudniray.config.js";


//create comment
export const createComment=async(req,res,next)=>{
    let {postId}=req.params;
    let {text}=req.body
    let userId=req.user._id;                                                                                                                                                                     //the user who creating the comment 
    let post = await Post.findOne({_id:postId,isDeleted:false})
    if(!post){
        return next(new Error("Post not found ",{cause:404}))
    }
    //now every thing is good ..first if the user uploaded image
    let image;
    if(req.file){
        // uplaod it on cloudinary 
        let {secure_url,public_id}=await cloudinary.uploader.upload(req.file.path,
            {folder:`${process.env.CLOUD_FOLDER_NAME}/users/${post.user}/posts/${post.cloudFolder}/comments`
        })
        image= {secure_url,public_id}
        //save it to the database
    }
    const comment=await Comment.create({text,image,post:postId,user:userId})
    return res.status(201).json({success:true,message:"Comment created successfully",comment})
}


//update comment
export const updateComment=async(req,res,next)=>{
    let {commentId}=req.params;
    let {text}=req.body
    let userId=req.user._id;                                                                                                                                                                     //the user who creating the comment 
    let comment=await Comment.findOne({_id:commentId,isDeleted:false})
    if(!comment){
        return next(new Error("Comment not found ",{cause:404}))
    }
    let post = await Post.findOne({_id:comment.post,isDeleted:false})
    if(!post){
        return next(new Error("Post not found ",{cause:404}))
    }
    if(comment.user.toString()!=userId.toString()){
        return next(new Error ("You are not authorized to do this action",{cause:403}))
    }
    //now every thing is good ..first if the user uploaded image , we wont upload it directly, we will upload it on couldinary and after that take the link of it and its pubilc id and save them to teh database
    if(req.file){
        let image;
        // uplaod it on cloudinary 
        let {secure_url,public_id}=await cloudinary.uploader.upload(req.file.path,
            {folder:`${process.env.CLOUD_FOLDER_NAME}/users/${post.user}/posts/${post.cloudFolder}/comments`
        })
        image= {secure_url,public_id}
        //delete previous image on the comment
        if(comment.image){
            await cloudinary.uploader.destroy(comment.image.public_id)
        }
        comment.image=image;                                      //update the comment with the new one 
    }
    //save it to the database
    comment.text=text?text:comment.text;
    await comment.save();
    let updatedComment=await Comment.findById(commentId)
    return res.status(200).json({success:true,message:"comment updated successfully",updatedComment})
}


//delete comment-soft delete 
export const deleteComment=async(req,res,next)=>{
    let userId=req.user._id;                        //the user who doing the action , "Delete"
    let {commentId}=req.params;
    let comment=await Comment.findOne({_id:commentId,isDeleted:false})
    if(!comment){
        return next(new Error("Comment not found",{cause:404}))
    }
    let post =await Post.findOne({_id:comment.post,isDeleted:false})
    if(!post){
        return next(new Error("Post not found",{cause:404}))
    }
    //now i want to check , who is making the delete the authorized people to delete a comment is        1- user who created it           2-owner of the post      3- admin for a specific reason
    let commentCreator= userId.toString()===comment.user.toString()?true:false
    let postOwner= userId.toString()===post.user.toString()?true:false
    let admin = req.user.role==roles.admin?true:false;

    if(!commentCreator && !postOwner&& !admin){
        return next(new Error("You are not authorized to delete the comment",{cause:403}))
    }
    comment.isDeleted=true;                                   //soft delete
    comment.deletedBy=req.user._id;
    await comment.save();
    return res.status(200).json({success:true,message:"Comment deleted successfull"})
}


//get all comments for a specific post ,so we will be given the post id    post /:postId/comment,we have 2 ways :
//1- the first way what we make here , we have the postId ,so we will get the post , and after it we will get all comments which has this post id.
//2 the second way as what we make in getsingle post , using virtual popualte , to make  a virtual field called comments which is not stored in database and calcuated at each query , to get the comments that has (post) field equal to (_id) field in post model==>that is done in post model and getsingel post
export const getAllCommentsForPost=async(req,res,next)=>{
    let {postId}=req.params;
    let post=await Post.findOne({_id:postId,isDeleted:false})
    if(!post){
        return next(new Error("Post not found ",{cause:404}))
    }
    let comments=await Comment.find({post:postId,isDeleted:false , parentComment:{$exists:false}}).select("user text").populate([                                               //take care here of a small thing , iam getting all the comments and the replies comes from populate for each comment and all is good , but also with comments you will find replies again as separated comment since it is a comment realy , so i told him not to return the comments that has parentcomment meaning not to return replies with comments , it will be returned from virtual populae with each comment
        {path:"user",select:"userName email -_id"},
        {path:"replies",select:"userName email -_id text"}
    ]
    )
    return res.status(200).json({success:true,message:"Comments found successfully",post,comments})
}


//like unlike comment 
export const likeUnlikeComment=async(req,res,next)=>{
    let {commentId}=req.params
    let comment =await Comment.findOne({_id:commentId,isDeleted:false})
    if(!comment){
        return next(new Error("Comment not found ",{cause:404}))
    }
    let post=await Post.findOne({_id:comment.post,isDeleted:false})
    if(!post){
        return next(new Error("Post not found ",{cause:404}))
    }
    //check the user in the likes array or not 
    let userExistenceInLikes=comment.likes.find((user)=>user.toString()===req.user._id.toString())
    //if user not in likes , put him
    if(!userExistenceInLikes){
        comment.likes.push(req.user._id)
    }
    else{
    //if user was in likes  , filter him
        comment.likes=comment.likes.filter((user)=>user.toString()!==req.user._id.toString())
    }
    await comment.save();
    let populatedComment=await Comment.findById(commentId).populate({path:"likes",select:"userName profilePicture.secure_url"})
    return res.status(200).json({success:true,message:"Action done successfully",populatedComment})
}


//add reply on comment             // the main idea when you add a reply ==>you are adding a normal comment , but you add with it the parent comment you replied on , it is so easy
export const addReply =async(req,res,next)=>{
    let {commentId}=req.params;
    let {text}=req.body;
    let comment=await Comment.findOne({_id:commentId,isDeleted:false});
    if(!comment){
        return next(new Error("Comment not found ",{cause:404}))
    }
    let post=await Post.findOne({_id:comment.post,isDeleted:false})
    if(!post){
        return next(new Error("Post not found ",{cause:404}))
    }
    //if he added image
    let image;
    if(req.file){
        let {secure_url,public_id}=await cloudinary.uploader.upload(req.file.path,
        {folder:`${process.env.CLOUD_FOLDER_NAME}/users/${post.user}/posts/${post.cloudFolder}/comments`})
        image={secure_url,public_id};
    }
    const reply=await Comment.create({text,image,parentComment:commentId,post:comment.post,user:req.user._id})
    return res.status(200).json({success:true,message:"Relpy added successfully",reply})
}


//hard delete comment from the database with all its replies using deleteOne and post hook , see the explanation in sketch week 15 session 2  , all what i want you to know , is there is  a hook after you make deleteOne to a comment this hook will be executed =>it is a function that deltes all the comment replies    see it in db in comment model   
export const hardDeleteComment=async(req,res,next)=>{
    let userId=req.user._id;                        //the user who doing the action , "Delete"
    let {commentId}=req.params;
    let comment=await Comment.findOne({_id:commentId,isDeleted:false})
    if(!comment){
        return next(new Error("Comment not found",{cause:404}))
    }
    let post =await Post.findOne({_id:comment.post,isDeleted:false})
    if(!post){
        return next(new Error("Post not found",{cause:404}))
    }
    //now i want to check , who is making the delete the authorized people to delete a comment is        1- user who created it           2-owner of the post      3- admin for a specific reason
    let commentCreator= userId.toString()===comment.user.toString()?true:false
    let postOwner= userId.toString()===post.user.toString()?true:false
    let admin = req.user.role==roles.admin?true:false;

    if(!commentCreator && !postOwner&& !admin){
        return next(new Error("You are not authorized to delete the comment",{cause:403}))
    }
    // here i will use deleteOne and post hook which is coded in comment model  ,  when the comment is deleted ==>all its replies will be deleted automatically using post hook which will be executed after deleteOne
    await comment.deleteOne();
    return res.status(200).json({success:true,message:"Comment deleted successfully with its replies"})
}


