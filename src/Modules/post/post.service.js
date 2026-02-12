import { nanoid } from "nanoid";
import Post from "../../DB/models/post.model.js";
import cloudinary from "../../Utils/file upload/cloudniray.config.js";
import { roles } from "../../DB/models/user.model.js";

export const createPost = async(req,res,next)=>{
    let {text}=req.body;
    //now i want to upload the images which is in req.files on cloudinary and you used multer in cloudupload function 
    let images=[]
    let cloudFolder;
    if(req.files?.length){
        cloudFolder=nanoid();                                                                                                                                              //for creating a rondom if for the post folder since we havent id for it since it hasnt been created yet
        for(let file of req.files){
            let {secure_url,public_id}=await cloudinary.uploader.upload(file.path,{folder:`${process.env.CLOUD_FOLDER_NAME}/users/${req.user._id}/posts/${cloudFolder}`})
            images.push({secure_url,public_id})
        }
    }
    let post =await Post.create({text,images,user:req.user._id,cloudFolder})
    return res.status(200).json({success:true , message :"Post created successfully",post})
}


export const updatePost=async(req,res,next)=>{
    let {text}=req.body;
    let {id}=req.params
    let post = await Post.findOne({_id:id,user:req.user._id,isDeleted:false})
    if(!post){
        return next(new Error("Post not found ",{cause:404}))
    }
    //now its time if there are images now i want to upload the images which is in req.files on cloudinary and you used multer in cloudupload function 
    let images=[]
    if(req.files?.length){
        for(let file of req.files){
            let {secure_url,public_id}=await cloudinary.uploader.upload(file.path,{folder:`${process.env.CLOUD_FOLDER_NAME}/users/${req.user._id}/posts/${post.cloudFolder}`})
            images.push({secure_url,public_id})
        }
        //delete previous images from cloudinary
        if(post.images.length){
            for(let image of post.images){
                let result = await cloudinary.uploader.destroy(image.public_id)
            }
        }
        //make the images of the post with new images
        post.images=images
    }
    post.text=text?text:post.text;
    await post.save();
    return res.status(200).json({success:true , message :"Post updated successfully",post})
}


export const deletePost=async(req,res,next)=>{
    let {id}=req.params;
    let post= await Post.findOne({_id:id,isDeleted:false})
    if(!post){
        return next(new Error("Post not found ",{cause:404}))
    }
    if(! (post.user).toString() === req.user._id || !req.user.role===roles.admin){
        return next(new Error("You are not authorized to do this action",{cause:403}))
    }
    post.isDeleted=true                                                   //soft delete , not to delete it permanently from db
    post.deletedBy=req.user._id;
    await post.save();
    return res.status(200).json({success:true,message:"Post soft deleted successfully"})
}


export const restorePost=async (req,res,next)=>{
    let {id}=req.params;
    let post =await Post.findOneAndUpdate({_id:id,isDeleted:true,deletedBy:req.user._id}    
        ,{isDeleted:false,$unset:{deletedBy:0}},    
        {new:true , runValidators:true , })
    if(!post){
        return next(new Error("Post not found",{cause:404}));
    }
    return res.status(200).json({success:true,message:"Post restored successfully",post})
}


export const getSingelPost=async(req,res,next)=>{
    let {id}=req.params;
    let post=await Post.findOne({_id:id,isDeleted:false}).populate([
        {path:"user",select:"userName profilePicture.secure_url"},
        {path:"comments",select:"text"}                //virtual populate =>go to db in posts model and you will understand 
    ])
    if(!post){
        return next(new Error("Post not found ",{cause:404}))
    }
    return res.status(200).json({success:true,message:"post found successfully",post})
}


export const getAllActivePosts=async(req,res,next)=>{
    let posts;
    let page=Number(req.query.page)||1 
    if(req.user.role==roles.admin || req.user.role==roles.superAdmin){
        posts=await Post.find({isDeleted:false}).populate({path:"user",select:"userName profilePicture.secure_url"}).paginate(page)
    }
    else if(req.user.role===roles.user){
        posts=await Post.find({isDeleted:false,user:req.user._id})
    }
    return res.status(200).json({success:true,message:"Posts found successfully ",posts})
}


export const getAllDeletedPosts=async(req,res,next)=>{
    let posts;
    if(req.user.role==roles.admin){
        posts=await Post.find({isDeleted:true}).populate({path:"user",select:"userName profilePicture.secure_url"})
    }
    else if(req.user.role===roles.user){
        posts=await Post.find({isDeleted:true,user:req.user._id})
    }
    return res.status(200).json({success:true,message:"posts found successfully ",posts})
}


export const likeUnlikePost=async(req,res,next)=>{
    let {id}=req.params;
    let userId=req.user._id;
    let post = await Post.findOne({_id:id,isDeleted:false})
    if(!post){
        return next(new Error("post not found !",{cause:404}))
    }
    let userExistenceInLikes= post.likes.find((user)=>user.toString()==userId.toString())
    //if the user not in the likes , add him
    if(!userExistenceInLikes){
        post.likes.push(userId)
    }
    //the user in likes , remove him with filter
    else{
        post.likes=post.likes.filter((user)=>{
            return user.toString() !==userId.toString()
        })
    }
    await post.save();
    let populatedPost=await Post.findById(id).populate({path:"likes user",select:"userName"})
    return res.status(200).json({success:true,message:"Action done successfully",populatedPost})
}