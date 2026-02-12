import User from '../DB/models/user.model.js';
import { verifyToken } from '../Utils/token/token.js';

const isAuthinticated=async(req,res,next)=>{                                                                                                                            //this is a middleware to be put before the logic , and it will be used in multipe places , so due to never redunduncy we put it here and will use it where we want 
        let {authorization}=req.headers;                                                                                                                                         //first we take the token from  Authorization variable from headers as       Bearer <token>
        if(!authorization ){                                                                                                                                                               //if the front didnt send the authorization variable at all
            return  next(new Error("token is required !!",{cause:401}))
        }
        if(!authorization.startsWith("Bearer")){                                                                                                                              //if the front send the token but it is not Bearer token , as all people in the comunity work
            return next(new Error("invalid token",{cause:401}))
        }
        let token=authorization.split(" ")[1]                                                                                                                                 //here i extract the token from Bearer eggignegegkemgndfndfdnfdfndkfdnfdkffn
        if (!token) {
            return next(new Error("token is missing", { cause: 401}));
        }
        try{
            var {id}=verifyToken(token)                                                                                                                                           //we used verifyToken function which takes the token and returns the id and email you used to create it (function i build in utils in token folder ) , now you have the id from the token, use it to find the user easily
        }catch(error){                                                                                                                                                                    //if he founds error in extracting the id and email from the token , that means that the token invalide      my be      Bearer hameragabmokhtar     so he will see Invalie Token !!!
            return next(new Error("Invalid Token!!",{cause:401}))
        }                                                                                                                                            
        let user=await User.findById(id).select("-password")                                                                                                                                     //searching about this user if he is found or not 
        if(!user){
            return  next(new Error("Uer not found",{cause:401}))
        }

        if(!user.isActivated){
            return  next(new Error("acount is deactivated , activate it first",{cause:403}))
        }
        if(user.freezed){                                                                                                                                              
            return  next(new Error("acount is banned by admins",{cause:403}))                                                                        //for checking if the acount is freezed by the app admins for a specific reason .
        }
                                                                                                                                                                                             //for checking on token validity(if the token still valid) thats   if the user changed password , i will check on changed at which is put when the user changes his password and the time the token initiated at , if the was logging and have token and after it changes his password , we must stop this token and by this he will be logged out of all devices and make him login again
        const encoded=verifyToken(token); 
        if(user.changedAt?.getTime() >= encoded.iat*1000){                                                                                                //changed at will take a value when you change password , so we will check on it if it is greater than initiated at of the token (iat)  which comes from verification on token , if it is greater , that means that the user changed password and this token is invalid now , he should login again in any device
            return next(new Error("password was changed ,please login again",{cause:401}))
        }

        req.user=user;                                                                                                                                                          //now the user is found and all is good , give it to the req object to access on it in the next stages , now you can access this user in the logic function that will be executed after this middleware throw req.user
        return next();                                                                                                                                                            //if all is good(the user is authinticated) go and execute the next function ==> dont foget it , its so important in middlewares
}

export default isAuthinticated;
//now , this middleware can be used in any place before any logic to check if the user is authintcated or not , (separated)