import User, { defaultProfilePicture } from '../../DB/models/user.model.js';
import { compare, hash } from '../../Utils/hashing/hash.js';
import { linkEmailEmitter } from '../../Utils/send emails/email.event.js';
import { verifyToken } from '../../Utils/token/token.js';
import cloudinary from './../../Utils/file upload/cloudniray.config.js';
import { areFriends, existInFriendsRequests } from './helpers/checkFriends.js';

export const profile=async(req,res)=>{
        let user = req.user;                                                                                                                                                     //req.user which was added in authentication middleware
        return res.status(200).json({success:true,message:"user found successfully" , data:user})
}


export const updateProfile=async(req,res,next)=>{
    //first , the validations are done in the validation middlerware and you can pass the req.body without any fear because is passed the validation and all of it is good now ..here the req.body will be only the userName  , if you added anything more the validation with schema will give you error , so i passed here the body and iam safe
    let updatedUser = await User.findByIdAndUpdate(req.user._id,{...req.body},{new:true, runValidators:true}).select("-password");
    return res.status(200).json({success:true,message:"Profile updated successfully!" , data:updatedUser})
}


export const changePassword=async(req,res,next)=>{
    //validations are done on old and new passoword if they are the same and if password and confirm password are not the same 
    //now its time to check if this old password is correct or noy , and you have the user in req.user  gave to you from authentication
    let user=await User.findById(req.user._id)
    let {oldPassword,newPassword}=req.body;
    let oldPasswordCheck= compare({text:oldPassword , hashedText:user.password});
    if(!oldPasswordCheck){
        return next(new Error("Invalid old password",{cause:403}))
    }
    let updatedUser=await User.findByIdAndUpdate(req.user._id,{password:hash({text:newPassword}),changedAt:Date.now()}).select("-password");     //dont forget to add changed at here , becasue in the authentication middleware i compare the time the token created with the time the password was changed , if the time the password was changed is bigger that means that the user changed the password , and there i give him error tell him to go to login again 
    return res.status(200).json({success:true,message:"password changed successfully", data:updatedUser})
}


export const deactivateAcount=async(req,res,next)=>{                                                                         //the user or admin deactivates his acount 
    let deactivatedAcount = await User.findByIdAndUpdate(req.user._id,{isActivated:false},{new:true , runValidators:true}).select("-password")
    return res.status(200).json({success:true,message:"account deactivated successfully" , data:deactivatedAcount})
}


export const activateAcountRequest=async(req,res,next)=>{                                                             //the user hits this endpoint to activate his acount , we will send him and email with link verification , when he click it , it will handle that in the next endpoint
    let {email}=req.body;
    let user=await User.findOne({email})
    if(user.isActivated==true){
        return next(new Error("Acount is already activated",{cause:409}))
    }
    linkEmailEmitter.emit("sendEmail",req.body.email, undefined,"Activate you Acount","activateAcount")
    return res.status(200).json({success:true,message:"Verification link sent to your email successfully"})
}


export const activateAcount=async(req,res,next)=>{                                                                          //this is another way to activate acout and send email to user .... this endpoint will work when you send to the user in his email a link 
    let {token}=req.params;                                                                               //now , this time the token will comes in params when the user clicks on the link came to him in the email , by this click the user is making a get request on this path  auth/is_authinticated/:token , he made a get request by that , so i take the token from it to activate his account (make is activated true)
    let {email}=verifyToken(token);
    let user=await User.findOne({email});
    if(!user){
        return  next(new Error("User not found",{cause:404}))
    }
    //if everything is good , activate the acount and return a response to tell the user that 
    user.isActivated=true;
    await user.save();
    return res.status(200).json({success:true,message:"Acount activated successfully !!"})
}


export const updateEmail=async(req,res,next)=>{
    //i checked on the user existence in the authentication middleware , now i want to check if his password is true or not 
    let {password,newEmail}=req.body;
    //check user existence with the new email , may be a user with that new email
    let newUser=await User.findOne({email:newEmail})
    if(newUser){
        return next(new Error("User with the new email already exists",{cause:409}))
    }
    let user=await User.findById(req.user._id).select("+password")
    console.log(user.password)
    console.log(password)
    const match=compare({text:password, hashedText :user.password});
    if(!match){
        return next(new Error("Wrong password!",{cause:401}))
    }
    //now everything is good and he is the owner of the acount , since the password is right ,
    //now we want to send an email to the new email to verify it , in the email will be there a link , when he clicks on it , we will verify the email
    linkEmailEmitter.emit("sendEmail",newEmail,req.user._id,"Verify the new email","verifyUpdateEmail");
    return res.status(200).json({success:true,message:"verification email sent to the new email successfully"})
}

export const verifyUpdateEmail=async(req,res,next)=>{
    let {token}=req.params;
    let {email,userId}=verifyToken(token)                                                                                                 //this is the new email, we make to it extraction since we added it as a payload and go and look to send email event.js and the above function when we used it and passed to it the new email
    let user = await User.findById(userId)
    if(!user){
        return next(new Error("user not found ",{cause:404}))
    }
    user.email=email;                                                                                                                             //updating the user email with the new email
    await user.save();
    return res.status(200).json({success:true,message:"Email updated successfully"})
}


// //adding profile picture with the appraoch the image was saved on device not cloudinary
// export const profilePicture=async(req,res,next)=>{
//     //before this logic and in the middleware before it you stored the image in the storage and have its path in ( req.file.path) ==> multer added to you req.file which have the file and all its details and one of the details is req.file.path
//     let user =await User.findByIdAndUpdate(req.user._id,{profilePicture:req.file.path},{new:true})        
//     return res.status(200).json({success:true,message:"profile picture updated successfully", user})
// }










// //with the approach the image saved on device
// export const deleteProfilePicture=async(req,res,next)=>{
//     let user = await User.findById(req.user._id)
//     //1-i want to delete it from my device 
//     let fileFullPath=path.resolve(".",user.profilePicture)
//     fs.unlinkSync(fileFullPath)
    
//     //1-i want to delete it from database and make profile picture= default profile pricture
//     user.profilePicture=defaultProfilePicture;
//     await user.save();
//     return res.status(200).json({success:true,message:"profile picture deleted successfully"})
// }















//the function to add profile picture which is saved to cloudinary and take the link and save it to the  database.



export const addProfilePicture=async(req,res,next)=>{
    let user=req.user;
    if (!req.file) {
        return next(new Error("Profile picture is required", { cause: 400 }));
    }
    // i have the file in req.file  now since i used singe method .. it is save in temp file in my device to upload it on cloudinary
    //now its time to save it to cloudinary 
    console.log(req.file)                                                                                                                                                    // req.file will be the image with its 8 things    fieldname,originalname,enconding,mimetype,destination,filename,path,size
    try{
        let {secure_url,public_id} = await cloudinary.uploader.upload(req.file.path,{folder:`${process.env.CLOUD_FOLDER_NAME}/users/${user._id}/profile-pictures`})                                                               //the right side makes uploading on cloudinary and returns the results after uploading which contains secure_url of the image on cloudinary and public_id of the image on cloudinary , now save it in the database
        user.profilePicture={secure_url,public_id} 
        await user.save();
        return res.status(200).json({success:true,message:"Profile picture updated successfully" , data:user})
    }  catch(error){
        return next(error)
    }                                                                                                                                    
}


export const deleteProfilePicture=async(req,res,next)=>{
    let user=await req.user;
    //delete if from cloudinary(takes public_id) and after that deleting it from db and make the default is the current
    let results=await cloudinary.uploader.destroy(user.profilePicture.public_id)
    if(results.result=="ok"){       //if it deleted successfully , delete it from the db
        user.profilePicture=defaultProfilePicture;
        await user.save();
        return res.status(200).json({success:true,message:"profile picture deleted successfully!" , data:user})
    }
}


//send friend request
export const sendFriendRequest=async(req,res,next)=>{
    let senderUser=req.user;
    let {friendId}=req.params;
    let friend=await User.findOne({_id:friendId,freezed:false})
    if(!friend){
        return next(new Error("Friend is not found",{cause:404}))
    }
    //here , we want to send friend requests to users who are in our friends or in our friend requests ..... and also we are not in there friends or in there friendsRequests (i send to him friend request before )  ==>this logic is not for the send request pure .. so we will put those two functions in helper in user folder and user them here 
    if(areFriends(senderUser,friend)){
        return next(new Error("You are friends already !!",{cause:409}))
    }
    if(existInFriendsRequests(senderUser,friend)){
        return next(new Error("Already in friend requests before ",{cause:409}))
    }
    //now all is good and there are no problems to add this friend in friendRequests
    friend.friendsRequests.push(senderUser._id)
    await friend.save();
    return res.status(200).json({success:true,message:"Friend request sent successfully!!"})
}


//accept friend request
export const acceptFriendRequest=async(req,res,next)=>{
    let user=req.user;
    let {friendId}=req.params;
    let friend=await User.findOne({_id:friendId,freezed:false})
    if(!friend){
        return next(new Error("Friend is not found",{cause:404}))
    }
    if(!user.friendsRequests.includes(friend._id)){
        return next(new Error("Friend is not in friends Requests",{cause:404}))
    }
    if(areFriends(user,friend)){
        return next(new Error("You are friends already !!",{cause:409}))
    }
    //now all is good and there are no problems to add this friend in friendRequests
    friend.friends.push(user._id)
    user.friends.push(friend._id);
    user.friendsRequests= user.friendsRequests.filter((user)=>{return user.toString() !=friend._id.toString()})                    //take care here , friendsRequests is array of object ids not {_id:dgegegege}
    await friend.save();
    await user.save()
    return res.status(200).json({success:true,message:"friend request accepted successfully!!"})
}