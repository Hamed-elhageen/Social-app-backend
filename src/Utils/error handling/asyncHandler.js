//we used this instead of try catch in each function , the fuction you want to put in it try and catch , pass it as a parameter to asynchandler function and asyncHandler function also now will take a parameter so it will return a middleware (req,res,next) , so you can use it in the chain now .
const asyncHandler=(fn)=>{
return (req,res,next)=>{
    try{
    fn(req,res,next);
    }catch(error){
        return next(new Error(error))
    }
}
}

export default asyncHandler;