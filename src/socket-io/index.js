import { Server } from "socket.io"
import socketAuth from "./middleware/socket.authentication.js"
import User from "../DB/models/user.model.js"
import Chat from "../DB/models/chat.model.js"

export const runSocket=(server)=>{
    //1-creating the server for socket io
    const io=new Server(server,{                                                             
        cors:{                                                                                                                                                                                        // here i added cors to avoid cors error , here those are separated from the express server , its separated socket io server and you must allow users to connect to it , here i allowed all to connect.
            origin:"*"
        }
    })


   //2-socketAuth middleware
    io.use(socketAuth)                                                                                                                                                                  //this is the authentication middleware for each user connected to the server  and the front passed the token in connection in handshake.auth.token and i take it and extracted from it the user and checked on it and knew the user that is connecting to me and put it in socket object which i will use in comming logic     socket.user


    //3-handling the connection
    io.on("connection",(socket)=>{                                                                                                                                                //here i will pick the socket which will connect on me (in soket object)
        console.log("New user connected : "+ socket.user.userName +" with id :" +socket.id)
    
    
    //-getting current sockets (online users)
    let currentSockets=io.of("/").sockets;
    console.log(currentSockets)                                                                                                                                                  //this will print an array of key and value  , the key is the id of the socket and value will be the details of the socket
    let onlineUsers=[]
    for (const [id,socket] of currentSockets) {
        onlineUsers.push({socketId:id,userName:socket.user.userName,userPic:socket.user.profilePicture.secure_url})
    }
    io.emit("users",onlineUsers)                                                                                                                                                 //emitting users event and send with it onlineusers , the frontend listen on this event and takes those online users and them in the ui in online people


    //-when a user become online(connected)
    socket.broadcast.emit("user_connected",{userName:socket.user.userName})                                                                     //emit user_connected event and sending with it the connected user , this event the front is listening on and  takes this user and make and alert that he is online to all connected users . (so i used socket.broadcast.emit), 


    //-when a user become offline
    socket.on("disconnect",()=>{                                                                                                                                            //the flow will be like that , whe the user clicks on logout or closes the app , the front will emit disconnect event , and i will listen on it and emit and evet to all connected users exept me(so i used socket.broadcast.emit) called user_disconnect and with it the user , the front will take the user and send alert that the user is offline now (to all connected users as i did)
        socket.broadcast.emit("user_disconnected",{socketId:socket.id,userName:socket.user.userName})
    })


    //4-when a user send message                                                                                                                                         //the flwo will be like that , the user clicks on send message , the front will emit an event called , private message , i will listen on this event and take from him the message and to  ... after this i will emit another event called private message and sending with it the message and from which will be listned by the another front and emitting that event and take the message and from .
    socket.on("private-message",async({message,to})=>{
        let messageContent=message;
        let friendId=to;
        let friend=await User.findById(friendId);
        if(!friend){
            return next(new Error("Friend User not found",{cause:404}))
        }
        let chat=await Chat.findOne({users:{$all:[socket.user._id,friendId]}});
        if(!chat){
            await Chat.create({users:[socket.user._id,friendId],messages:[{sender:socket.user._id,messageContent}]})
        }
        else{
        chat.messages.push({sender:socket.user._id,messageContent})
        await chat.save();
        }
            //emitting the event that another front is listening on and will take from it message , from
            socket.to(to).emit("private-message",{message,from:socket.user.userName})
        })
    })
    }