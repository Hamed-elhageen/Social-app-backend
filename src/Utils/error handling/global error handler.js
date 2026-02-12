import multer from "multer";
const globalErrorHandler = (error, req, res, next) => {                                    //take care of the global error handler since it is the specific one which takes four parameters     error , req,res,next ,   in any place of the project , if next has anything inside it so the request will go to this global error handler      next(new Error("sorry , not found",{cause:404}))     => by this it will come to global error handler
    const status = error.cause || 500;

      // لو الخطأ من multer
    if (error instanceof multer.MulterError) {                                               //for examble in uploading image with fieldname different than the required , that is error in multer must be handled and have status code 400 , if you leave it , it will be 500 internal server error and that is not true
        return res.status(400).json({
            success: false,
            message: error.message,
            stack:error.stack
        });
    }
    return res.status(status).json({
        success: false,
        message: error.message,
        stack:  error.stack 
    });
};

export default globalErrorHandler;
