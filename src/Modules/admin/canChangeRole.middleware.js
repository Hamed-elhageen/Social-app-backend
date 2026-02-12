import User, { roles } from "../../DB/models/user.model.js"

export const checkRoles=async(req,res,next)=>{
    let allRoles=Object.values(roles)       //[user , admin ,superadmin]
    let changingUser=req.user._id
    let targetUser=await User.findById(req.body.userId) 
    if(!targetUser){
        return next(new Error("User not found ",{cause:404}))
    }
    let changingUserRole=req.user.role;
    let targetUserRole=targetUser.role;

    let changingUserRoleIndex=allRoles.indexOf(changingUserRole)
    let targetUserRoleIndex=allRoles.indexOf(targetUserRole)

    const canModify=changingUserRoleIndex > targetUserRoleIndex
    if(!canModify){
        return next(new Error("You are not allowed to changed this user role",{cause:403}))
    }
    return next()
}