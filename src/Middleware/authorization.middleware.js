const isAuthorized=(roles)=>{                                                                                                         //authorization middleware takes from us the roles that is authorized for the endpoint and check the user role agianst them if he is authorized or not
    return (req,res,next)=>{                                                                                                                //and it must return a middleware to be put in the chain , in the normal like authentication , it was a middleware to be put in the chain , but here it takes a parameter so now i will return a middleware , now you must understand it  , if you want to put a middleware (req,res,next) ok no problems , but if this middlware want to take a parameter like authorization , make it a function to take this parameter and make it return a middleware to put this function in the chain safely
        if(!roles.includes(req.user.role)){                                    
            return next(new Error("You are not Authorized!",{cause:401}))
        }
        return next()                                                                                                                           //dont forget this to go to the next logic in the chain
    }
}
export default isAuthorized;