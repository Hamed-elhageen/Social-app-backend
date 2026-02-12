import mongoose, { Query, Types } from "mongoose";
import cloudinary from "../../Utils/file upload/cloudniray.config.js";

const commentSchema=mongoose.Schema({
    post:{
        type:Types.ObjectId,
        ref:"Post",
        required:true
    },
    user:{
        type:Types.ObjectId,
        ref:"User",
        required:true
    },
    text:{
        type:String,
        required:function(){
            return this.image?false:true
        }
    },
    image:{
        secure_url:String,
        public_id:String
    },
    likes:[
        {type:Types.ObjectId
            ,ref:"User"
        }
    ],
    parentComment:{
        type:Types.ObjectId,
        ref:"Comment"
    },
    isDeleted:{
        type:Boolean,
        default:false,
    },
    deletedBy:{
        type:Types.ObjectId,
        ref:"User"
    }

},{timestamps:true,toJSON:{virtuals:true},toObject:{virtuals:true}})                                                                                                            //dont foget toJSON and toObject to make virtual populate work


commentSchema.virtual("replies",{                                                                                                                                                        //this is called virtual populate , we will return a replies for each comment and it is not stored in the database , yes you can do a virtual populate on the same model , see it in post model first , here i tell him to return a feild called relpies , with each comment it will return it and get the replies that has (parentComment) that equal to the (_id ) of the comment but dont forget to make populate({path:"replies"}) to it when you need it and dotn forget to add toJSON and toObject in the obove optional object
    ref:"Comment",
    foreignField:"parentComment",
    localField:"_id"
})


commentSchema.post("deleteOne",{query:false,document:true},                                                                                                   //post hook which will be executed automatically after the deleteOne is executed to delete all the replies of a comment when it is deleted , and take care of the second object  , i tell him to execute that after deleteOne , but if the deleteOne was executed on document ( one comment for examble) not a query 
    async function(doc,next){                                                                                                                                                           //take care doc is the document that used deleteOne which was     comment , here i will delete its replies ,=> i will delete any comment which have a parent comment like that and again and again
        let parentComment=doc._id
        //delete the images of the comment from cloudinary
        if(doc.image.secure_url){                                                                                                                                                    //and the recursion is working , when it loop again it wil delete the replies image also 
            await cloudinary.uploader.destroy(doc.image.public_id)
        }
        let replies=await this.constructor.find({parentComment})                                                                                              //this.constructor refers to the model of this document which is Comment
        if(replies.length){
            for(let reply of replies){
                await reply.deleteOne()                                                                                                                                         //now this is a recursion =>i was making this hook to be executed after deleteOne and here it is deleteOne , so it will work again and find the repies that have the parent comment equal to this reply , and delete them and so on until all the replies are deleted and that what we want.
            }
        }
        return next();                                                                                                                                                             // signal that the middleware is done..// indicate that the delete hook has completed successfully
    }
)

const Comment = mongoose.model("Comment",commentSchema)
export default Comment