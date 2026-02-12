import User from "../../DB/models/user.model.js";
import jwt from "jsonwebtoken";
import otpEmailEmitter from "../../Utils/send emails/email.event.js";
import { hash,compare } from "../../Utils/hashing/hash.js";
import { encrypt } from "../../Utils/encryption/enctypt.js";
import OTP from "../../DB/models/otp.model.js";
import { generateToken, verifyToken } from "../../Utils/token/token.js";


export const register =async(req,res,next)=>{
    //validation  is put as middlewares in the controller before logic , checking on password and confirm password matching is done in the validation middleware , here , will be only the pure logic for register
    let {userName,email,password}=req.body;
    let user=await User.findOne({email})
     if(user){                                                                                                                                                                                                             //untill this validation failed , if there were that email , the validation on database will refuse creating the email since it is unique , but we do that on backend for security also 
        return next(new Error("User with the same email already exists",{cause:409}))
    }
     //creating the user in the database
    await User.create({userName,
        email,
        password:hash({text:password}),
    })
    //send verification  email
    //take care , first we have a file to use node mailer to send email and this file is a function called sendEmail and takes from me {to: , subject: , html : } and you call this function and pass to it its parameters to make it work , in first we was calling this function here directly but it was taking alot of time on post man , the best practice is to make and event and listen on it and inside its listening execute the function of send emails , so if that event was triggered , it will run in the background and wont take time , which increase performance   
    otpEmailEmitter.emit("sendEmail",email);
    return  res.status(201).json({success:true,message:"OTP verfification code sent to your email successfully"})
}


//when the user register , we will send him an email with otp to verify his acount to activate it (isActivated=true)     ==>this is verify register with otp
export const verifyRegister =async (req,res,next)=>{
    let {email,otp}=req.body
    let user= await User.findOne({email})
    let otpCheck=await OTP.findOne({otp,email})
    if(!user){
        return next(new Error("User not found",{cause:401}))
    }
    if(!otpCheck){
        return next(new Error("Invalid OTP code ",{cause:403}))
    }
    user.isActivated=true
    await user.save();
    return res.status(200).json({success:true, message:"Acount activated successfully , try to login now"})
}

//take care there is no authentication or authorization in login or register , the user is in the first creating and logging not entering token
export const login =async(req,res, next)=>{
    let {email,password}=req.body;
    let user=await User.findOne({email});
    if(!user){
        return  next(new Error("User not found",{cause:401}))
    }
    const match=compare({text:password,hashedText:user.password})
    if(!match){
        return  next(new Error("Wrong password",{cause:401}))
    }
    if(!user.isActivated){
        return  next(new Error("You must activate your account first ",{cause:403}))
    }
    if(user.freezed){
        return  next(new Error("you acount has been banned by admins !",{cause:403}))
    }
    //now every thing is good , create a token and give it to the user , this generate token function i createn in utils 
    const access_token = generateToken({payload:{id:user._id, email:user.email,type:"access"},options:{expiresIn:'3d'}})
    const refresh_token = generateToken({payload:{id:user._id, email:user.email,type:"refresh"},options:{expiresIn:'10d'}})
    return res.status(200).json({success:true,message:"User logged in successfully" , data:user, access_token,refresh_token})
}


export const forgetPassword=async(req,res,next)=>{
    let {email}=req.body;
    let user=await User.findOne({email});
    if(!user){
        return next(new Error("User not found",{cause:401}))
    }
    if(!user.isActivated){
        return next(new Error("Acount needs to be activated first",{cause:403}))
    }
        if(user.freezed){
        return next(new Error("Acount is banned !",{cause:403}))
    }
    let subject="OTP code for reset password"
    otpEmailEmitter.emit("sendEmail",email,subject);
    return res.json({success:true, message:"OTP sent successfully to your email"})
}


export const resetPassword=async(req,res,next)=>{
    let {otp,email,password}=req.body;
    let user=await User.findOne({email});
    if(!user){
        return next(new Error("User not found",{cause:401}))
    }
    if(!user.isActivated){
        return next(new Error("Acount needs to be activated first",{cause:403}))
    }
        if(user.freezed){
        return next(new Error("Acount is banned",{cause:403}))
    }
    let otpExist=await OTP.findOne({otp,email});
    if(!otpExist){
        return next(new Error("Invalid otp",{cause:403}))
    }
    user.password=hash({text:password})
    user.save();
    return res.status(200).json({success:true , message:"passoword has been reset successfully, try to login now "})
}


export const refreshToken=async(req,res,next)=>{
    let {refresh_token} = req.body;
    let {id,email,type}=verifyToken(refresh_token);
    if(type!="refresh"){                                                                                                                                                                    //we added this because before we do it , if the user added his access token , it was will work , but now it must be only the refresh token 
        return next(new Error("Invalid token type ",{cause:401}))
    }
    let user=await User.findById(id)
    if(!user){
        return next(new Error("User not found",{cause:401}))
    }
    let access_token=generateToken({payload:{id,email},options:{expiresIn:'3d'}})                                                                           //when the front make refresh token (if the access-token ended for examble) , i generate to him a new token of the user details , and now this token is valide and when extracting it , it will get the user data again and work proberly ..........supose that the front end makes refresh token and the old access_token wasnt ended , the two tokens will work now untill they end .because both have the same user data and are valid , but always the front makes refresh token when the access_token ends
    return res.status(200).json({success:true,access_token})
}