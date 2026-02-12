import mongoose, { Types } from "mongoose";
// export const defaultProfilePicture='uploads/profilewebp.webp'                                         //for the way to save the image on device 
export const defaultProfilePicture={                                                                                       //when we upload the image on cloudinary , it returns to us alot of things , secure_url and public_id is the most important that we will need
    secure_url:'https://res.cloudinary.com/dtdzvm7we/image/upload/v1768689237/profilewebp_a8nucb.webp',
    public_id:'profilewebp_a8nucb'
}
export const roles={
    user:"user",
    admin:"admin",
    superAdmin:"superAdmin"
}
export const genders={
    male:"male",
    female:"female"
}
//take care this is a validation on database layer
const userSchema = mongoose.Schema({
    userName:{
        type:String,
        required:[true, "userName is required"],
        minLength:[2,"userName cant be less than 2 letters"],
        maxLength:[20,"userName cant be more than 20 letters"],
    },
    email:{
        type:String,
        required:[true, "email is required"],
        unique:[true,"email already exists"],
        match:[/^[^\s@]+@[^\s@]+\.[^\s@]+$/,"invalid email format"],
        lowercase:true
    },
    password:{
        type:String,
        required:true,
        minLength:[8,"password should be at least 8 letters"],
    },
    gender:{
        type:String,
        enum:Object.values(genders)
    },
    isActivated: {
    type: Boolean,
    default: false
    },
    freezed: {                                                                           //is done by the admin to stop the working on an acount due to rules
    type: Boolean,
    default: false
    },
    role:{
        type:String,
        enum:Object.values(roles),                                        //its value will be one of the roler array
        default:roles.user
    },
    // profilePicture:{                                                            //this was the first one to save the image on my device
    //     type:String,
    //     default:defaultProfilePicture
    // },
    profilePicture:{
        secure_url:{type:String , default:defaultProfilePicture.secure_url},
        public_id:{type:String,default:defaultProfilePicture.public_id}
    },
    friends:[{
        type:Types.ObjectId,
        ref:"User"
    }],
    friendsRequests:[{
        type:Types.ObjectId,
        ref:"User"
    }],
    changedAt:Date                                                       //we use it when the user changes password , we make it then= Date.now()
},{
    timestamps:true                                                      //this optional object is to add created at and updated at automatically
})

const User= mongoose.model("User",userSchema)                     

export default User;