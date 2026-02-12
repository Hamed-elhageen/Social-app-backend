import User from "../../DB/models/user.model.js";

export const changeRole=async(req,res,next)=>{                                                                  //this function is only for changing the role of the user  , but the checks of if the user who changs the role of this user is above him in jobs , will be in a middleware before the process of changing the role here (for examble the admin cant make user as superadmin ) ,, the admin can make the user =>admin and super admin can make the admin=>superadmin and so on
    let {userId,role}=req.body;
    let updatedUser=await User.findByIdAndUpdate(userId,{role},{new:true})

    return res.status(200).json({success:true,message:"Role changed successfully",updatedUser})
}