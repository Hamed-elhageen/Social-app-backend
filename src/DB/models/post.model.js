import mongoose, { Types } from "mongoose";

const postSchema=mongoose.Schema({
    text:{
        type:String,
        minlength:[3,"Post must be at least 3 letters"],
        required:function(){                                                                                                                                            //take care here , the logic is like facebook , the post must contain only text or only images , so if there were images , the required on text is false and vice verca ,    one of them by this is required
            return this.images.length?false:true;
        }
    },
    images:[{
        secure_url:String,
        public_id:String
    }],
    user:{
        type:Types.ObjectId,
        required:true,
        ref:"User"
    },
    likes:[{
        type:Types.ObjectId ,
        ref:"User"
    }],
    isDeleted:{
        type:Boolean,
        default:false
    },
    deletedBy:{
        type:Types.ObjectId,
        ref:"User"
    },
    cloudFolder:{                                                                                                                                                    //the folder where the post images will be put and that will be determined in the service , you will make a folder structure in cloudinary to separate images , not to put all in the same place and didnt know which relate to what
        type:String,
        required:function(){
            return this.images.length?true:false
        }
    }
},{timestamps:true , toJSON:{virtuals:true} , toObject:{virtuals:true} })


postSchema.virtual("comments",{                                                                                                                      //i used virual populate here , when returning a post to user  , i want to return it with all its comments , but comments has a separated model , and i wont make it as a feild here since it will be data redunducy and storage waste , so i will make the comments field as virtual (didnt stored in database ) and at each time it will be calculated , i will get from comment model any comment which has (post) field equal to (_id) field here and i make populate on comments when wanting to return it with post (in the service) , dont foget to do this populate (virtual populate ) because comments wont retrieved until you didnt do populate there , and dont foger toJson and toobject in timestamps object to make virtual populate work
    ref:"Comment",                                                                                                                                             //now , i make virtual populate to retrieve comments for each post which is in another model (i created a field here called comments but wont stored in the database) , here i told him to get comments from comment model which has "post" equal to _id of the post model here ,==>but dont foget to make the populate to comments in the servcie of get Singel post or the service that you need commnets with the post
    foreignField:'post',
    localField:'_id'
})


postSchema.query.paginate=async function(page){                                                                                     //take care of a very importan thing , each schema has inside it query which is object that contains all the methods that we use in querires like skip , limit , select and so on (await Post.find(user:req.user._id).skip().limit().select) =>this is an exabmble and all those methods are inside query object , so i will add to this object another method called paginate , and put in it all the logic of pagination and it will be used after the query in the service like that          await Post.find({isDeleted:false}).paginate(page)
    let limit=4                                                                                                                                                 //here i sat a fixed limit for each page 
    page=Number(page)||1;                                                                                                                         //defauld parameter if the user didnt enter a page , it will be the first page.
    let skip = limit*(page-1)                                                                                                                         //equation for skip (very important ) =>for the first page you wont skip any posts , for the second you will skip the first 4 , for the third page , you will skip the first 8 and so on

    let data = await this.skip(skip).limit(limit).lean()                                                                                    //this here refers to the query which will use paginate , which is here         await Post.find({isDeleted:fasle})  which was take skip and limit easily
    let totalItems=await this.model.countDocuments({isDeleted:false})                                                  //this here refers to the query which will use paginate , which is here         await Post.find({isDeleted:fasle})  and this query have inside it model which refers to the model fo the query which here is Post and inside model a function called  countDocuments() which give us the number of documents in this model           
    
    return {
        data,
        totalItems,
        currentPage:page,
        totalPages:Math.ceil(totalItems/limit),
        itemsPerCurrentPage:data.length
    }                                                                                                                                                     //this object which returned from paginate will be returned with the query that uses paginate  , here the query      await Post.find({isDeleted:false}).paginate(page)  will return the posts for the choosen page and return this object after them 
}


const Post = mongoose.model('Post',postSchema)
export default Post;

