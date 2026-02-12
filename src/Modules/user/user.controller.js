import { Router } from "express";
import * as userService from './user.service.js'
import isAuthinticated from "../../Middleware/authentication.middleware.js";
import asyncHandler from './../../Utils/error handling/asyncHandler.js';
import { roles } from "../../DB/models/user.model.js";
import isAuthorized from "../../Middleware/authorization.middleware.js";
import validation from "../../Middleware/validation.middleware.js";
import { changePasswordSchema, updateProfileSchema,updateEmailSchema, sendFriendRequestSchema, acceptFriendRequestSchema, activateAcountRequestSchema, addProfilePictureSchema } from "./user.validation.js";
import { cloudUpload } from "../../Utils/file upload/cloudinary_upload.js";
const userRouter=Router();

//get user profile , no data come here to make validation , the only coming here is token and validation on it is done in authentication middleware
userRouter.get("/",
asyncHandler(isAuthinticated),
isAuthorized([roles.user]),
asyncHandler(userService.profile)
)


//update user profile
userRouter.patch("/",
    asyncHandler(isAuthinticated),
    isAuthorized([roles.user,roles.admin]),
    validation(updateProfileSchema),
    asyncHandler(userService.updateProfile)
)


//change user password
userRouter.patch("/changePassword",
    asyncHandler(isAuthinticated),
    isAuthorized([roles.user,roles.admin]),
    validation(changePasswordSchema),
    asyncHandler(userService.changePassword)
)


//deactivate acount : the user or the admin can deactivate his acount for special reasons
userRouter.patch("/deactivate",                                                                                                                                          //soft delete , make isActivated =false
    asyncHandler(isAuthinticated),
    isAuthorized([roles.user,roles.admin]),
    asyncHandler(userService.deactivateAcount)
)


//this endpoint whill work when the user clicks on the link on his email to activate his acount again  ==>this endpoint takes from us email , no authentication or authorization middleware since the user is not logged at all  , his acount is deactivated 
userRouter.get("/activateAcountRequest",
    validation(activateAcountRequestSchema),
    asyncHandler(userService.activateAcountRequest)
)


//this endpoint whill work when the user clicks on the link on his email to activate his acount again 
userRouter.get("/activateAcount/:token",
    asyncHandler(userService.activateAcount)
)


//change user email
userRouter.patch("/updateEmail",
    asyncHandler(isAuthinticated),
    isAuthorized([roles.user]),
    validation(updateEmailSchema),
    asyncHandler(userService.updateEmail)
)


//verify updating emial => after sending an email to the user on the new emial with a link inside it a token when we extract it , will find  the new email .-- this endpoint will be executed when the user clickes on the link in the email ,  by this he will make get request and i will take the token from the parametes
userRouter.get("/verifyUpdateEmail/:token",
    asyncHandler(userService.verifyUpdateEmail)
)

//********************************************************************************************************************************************************* */
//here and up to the  stars line appling the approach of when the image saved on device
//add user profile picture , since it has a defaule image added in the database // this is the logic for saving the profile picture in device and take its path and save it in the database
// userRouter.post("/profilePicture",
//     asyncHandler(isAuthinticated),
//     isAuthorized([roles.user,roles.admin]),
//     upload(availableTypes.images).single("image"),                                                                                                                                            //here i used the upload function which i made and it returns an object which contails alot of functions like sinlge which is used when we upload one image , and it parses the body which is form data and contains the image file     and gives us after that req.file to use the file in the next logic      
//     asyncHandler(userService.profilePicture))




//delete user profile picture , since it has a defaule image added in the database       (this appraoach was when uploading the image on device)
// userRouter.delete("/profilePicture",
//     asyncHandler(isAuthinticated),
//     isAuthorized([roles.user,roles.admin]),
//     asyncHandler(userService.deleteProfilePicture))

//************************************************************************************************************************************************************* */

//this is the function that will add a profile picture but this time we will save the picture in cloudinary and take the link and save it in the database
userRouter.post("/addProfilePicture",
    asyncHandler(isAuthinticated),
    isAuthorized([roles.user,roles.admin]),
    cloudUpload().single("image"),                                                                                                                                            //here i used the upload function which i made and it returns an object which contains alot of functions like sinlge which is used when we upload one image , and it parses the body which is form data and contains the image file     and gives us after that req.file to use the file in the next logic      ... and the key "image" inside single function will be used to upload the image on postman in formdata             req.file will be the image with its 8 things    fieldname,originalname,enconding,mimetype,destination,filename,path,size
    validation(addProfilePictureSchema),
    asyncHandler(userService.addProfilePicture)
)



userRouter.delete("/deleteProfilePicture",
    asyncHandler(isAuthinticated),
    isAuthorized([roles.user,roles.admin]),
    asyncHandler(userService.deleteProfilePicture)
)


//send friend request , which will take from me the friendId which i will send request to , and at him will be added at friendsRequests my request (my _id)
userRouter.post("/sendFriendRequest/:friendId",
    asyncHandler(isAuthinticated),
    isAuthorized([roles.user]),
    validation(sendFriendRequestSchema),
    asyncHandler(userService.sendFriendRequest)
)


//accept friend request      .. this time iam (req.user) will accept friend request and will be added in my friends and deleted from my friendsReqeusts and also added in his friends 
userRouter.post("/acceptFriendRequest/:friendId",
    asyncHandler(isAuthinticated),
    isAuthorized([roles.user]),
    validation(acceptFriendRequestSchema),
    asyncHandler(userService.acceptFriendRequest)
)


export default userRouter;