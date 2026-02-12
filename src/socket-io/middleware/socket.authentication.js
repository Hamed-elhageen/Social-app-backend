import User from "../../DB/models/user.model.js";
import { verifyToken } from "../../Utils/token/token.js";

const socketAuth=async(socket,next)=>{
     let token= socket.handshake.auth.token;                                                                                                                          //the token the front was saving at localstorage and sent it to you when connection in object in auth in token
        if(!token){
            return next(new Error("Token not found!",{cause:404}))
        }
        let {id,email}=verifyToken(token);
        let user=await User.findById(id)
        if(!user){
            return next(new Error("User not found"))
        }
        socket.user=user;
        socket.id=user.id;                                                                                                                                                        //to make the socket id not changing for the one user if he opened another tap or refreshed the tap
        next()
}
//now the socket object has the user connected to the back end in socket.user and you can use it in the comming logic     (like req.user also ) but here will be socket.user
export default socketAuth;