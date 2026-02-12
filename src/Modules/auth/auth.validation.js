import joi from 'joi'
//this is the validation on backend layer ..validate on the coming data before it goes to the database
//register schema .. schema and rules for data which will come in the register endpoint .        (validation on backend layer ) using joi ==>take care to make it as what on database layer
export const registerSchema=joi.object({
    userName:joi.string().min(2).max(20).required(),
    email:joi.string().email().required(),
    password:joi.string().min(8).required(),
    confirmPassword:joi.string().required().valid(joi.ref("password")),
    //by this you make a validation on confirmPassword 
    gender:joi.string().valid("male","female")
}).required();


//login schema , for data which will come in the login enpoint , and take care if there are any extra things added it will give the front end error in post man
export const loginSchema=joi.object(
    {
        email:joi.string().required().email(),
        password:joi.string().min(8).required()
    }
).required()


//verifyRegister schema to handle the validation on data that will come in this endpoint which is email and otp
export const verifyRegisterSchema=joi.object(
    {
        email:joi.string().required().email(),
        otp:joi.string().length(4).required()
    }
).required()


//forgetPassword schema to handle the validation on data that will come in this endpoint which is email 
export const forgetPasswordSchema=joi.object(
    {
        email:joi.string().required().email(),
    }
).required()


//resetPassword  schema .. schema and rules for data which will come in the reset password endpoint (otp,email,password,confirmPassword)
export const resetPasswordSchema=joi.object({
    otp:joi.string().length(4).required(),
    email:joi.string().email().required(),
    password:joi.string().min(8).required(),
    confirmPassword:joi.string().required().valid(joi.ref("password")),
}).required();


//resetPassword  schema .. schema and rules for data which will come in the reset password endpoint .    (refresh token)
export const refreshTokenSchema=joi.object({
    refresh_token:joi.string().required(),
}).required();

