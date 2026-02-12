import mongoose from "mongoose";

const otpSchema=mongoose.Schema({
    email:{
        type:String,
        required:[true, "email is required"],
        unique:true,                                                                                                                        //here the email must be unique ,since it is not unique , by that may be more that one code for the same email , and by that when the user enters an old otp , i will pass him which is a big fault
        match:[/^[^\s@]+@[^\s@]+\.[^\s@]+$/,"invalid email format"],
        lowercase:true
    },
    otp:{
        type:String,
        required:true,
        match: [/^\d{4}$/, 'OTP must be 4 numbers']
    }
},
{timestamps:true})

otpSchema.index({createdAt:1},{expireAfterSeconds:300})                                      //this line means that the document will be deleted after its (createdAt) with 300 seconds 5 minutes

const OTP= mongoose.model("OTP",otpSchema)
export default OTP;