import Chat from "../../DB/models/chat.model.js";
import User from "../../DB/models/user.model.js";

//get chat between you (req.user) and another friend(friendId) in params
export const getChat=async(req,res,next)=>{
    let {friendId}=req.params;
    let friend=await User.findById(friendId);
    if(!friend){
        return next(new Error("user not found",{cause:404}))
    }
    let chat=await Chat.findOne({users:{$all:[req.user._id,friendId]}});
    if(!chat){
        return next(new Error("chat with this user not found",{cause:404}))
    }
    return res.status(200).json({success:true,message:"chat found successfully",chat})
}



//send message to a friend
//this is for testing send message , but it is done in socket io
export const sendMessage=async(req,res,next)=>{
    let {messageContent}=req.body;
    let {friendId}=req.params;
    let friend=await User.findById(friendId);
    if(!friend){
        return next(new Error("user not found",{cause:404}))
    }
    let chat=await Chat.findOne({users:{$all:[req.user._id,friendId]}});
    if(!chat){
        await Chat.create({users:[req.user._id,friendId],messages:[{sender:req.user._id,messageContent}]})
    }
    else{
    chat.messages.push({sender:req.user._id,messageContent})
        await chat.save();
    }
    let populatedChat=await Chat.findOne({users:{$all:[req.user._id,friendId]}}).populate({path:"users",select:"userName"})
    return res.status(201).json({success:true,message:"message sent successfully",populatedChat})
}