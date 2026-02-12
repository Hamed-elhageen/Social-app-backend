import mongoose, { Types } from "mongoose";

const messagesSchema=mongoose.Schema({                                                                                   // i make this only to write clean code not to create  a model for it , the messages which will put in the chat schema will be array of message , each message will have a sender and message , i separated them in a schema and put them insid the array in chat schema
    sender:{
        type:Types.ObjectId,
        ref:"User",
        required:true
    },
    messageContent:{
        type:String,
        required:true
    }
},{timestamps:true})


const chatSchema=mongoose.Schema({
    users: {
        type:[
            {
                type:Types.ObjectId,
                ref:"User"
            }
        ],                                                                                                                                                  //type will be array of users (specially 2)
        validate:{                                                                                                                                    //here i did a custom validator to make the array of users only 2
            validator:
                function(value){
                    return value.length==2;
                },
                message:"users must be only 2"                                                                                   //error message which will appear if the custom validator failed
        }
    },
    messages:[messagesSchema]                                                                                                //by this messages will be array of message , which is a sender and message content which i handeled separately in message schema
},{timestamps:true})

const Chat=mongoose.model("Chat",chatSchema)
export default Chat;