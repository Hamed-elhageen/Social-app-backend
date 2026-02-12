const notFoundHandler=(req,res,next)=>{
        return next(new Error("Path not found ",{cause:404}))
    }

    export default notFoundHandler;