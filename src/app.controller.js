import connectDB from "./DB/connection.js";
import authRouter from "./Modules/auth/auth.controller.js";
import userRouter from "./Modules/user/user.controller.js";
import globalErrorHandler from "./Utils/error handling/global error handler.js";
import notFoundHandler from "./Utils/error handling/notFoundHandler.js";
import postRouter from "./Modules/post/post.controller.js";
import commentRouter from "./Modules/comment/comment.controller.js";
import adminRouter from "./Modules/admin/admin.controller.js";
import cors from 'cors'
import chatRouter from "./Modules/chat/chat.controller.js";

const bootstrap=async(app,express)=>{
    await connectDB();                                                                                                                                      //database connection function , take care we make it await , since it takes time and return promise 
    app.use(express.json());                                                                                                                               //for parsing the body and make it work
    app.use(cors());                                                                                                                                            //we used this to handle cors error .. by this you made that anyone can send requests to your endpoints and you can specify but here i didnt want to do it 
    app.use("/uploads",express.static("uploads"))                                                                                             //we used this middleware , if any user make a request on chrome to open the photo by that     http//:localhost:3200/uploads/emry.jpg     i used this middleware to tell him if the request starts with uploads go and search in uploads folder and you will find it and the image will be shown and now when the front takes the image and tries to show it , it will be show successfully ==>this in uploading images on my local device not cloudinary
    app.use("/auth",authRouter)                                                                                                                       // here the routers : here i tell him any requerst starts with auth go to auth router , and in authRouter in auth controller we put the pathes of the endpoints that starts with auth
    app.use("/user",userRouter)
    app.use("/post",postRouter)
    app.use("/comment",commentRouter)
    app.use("/admin",adminRouter)
    app.use("/chat",chatRouter)
    app.use(notFoundHandler)                                                                                                                        //not found handler if the front enteres a path which is not found
    app.use(globalErrorHandler)                                                                                                                      //global error handler , if you add anything inside next() it will come here in error
}

export default bootstrap;