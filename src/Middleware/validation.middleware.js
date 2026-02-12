//this will be a middleware which will be put before the logic of the end points to check on comming data  based on a built schema which i will take it as a parameter .
//as i said to you before ,, you make a middleware (req,res,next) to put it before a logic , but if the middleware takes a parameter , you make it a function to take that parameter and returns a middleware(req,res,next) . so you can put this function in the chain as a middleware =. it returns middleware really
import joi from "joi";
import mongoose from "mongoose";
export const validation=(schema)=>{
    return(req,res,next)=>{
        let data={...req.body,...req.params,...req.query};                                                                                                               //the data i will validate on may come in body or params or query
        
        if(req.file||req.files?.length){                                                                                                                                             //and here i made a condition if there were file or files , it will be in the data object with the name (file)
            data.file=req.file||req.files;
        }
        let result =schema.validate(data,{abortEarly:false});                                                                                                      //dont forget to put abortearly =false to give you all the errors once , and in the schema i will put the things that will come to me , and i will validate the coming data against it
        if(result.error){
            let messages=result.error.details.map((obj)=>obj.message)
            return next(new Error ("validation error : "+messages,{cause:400}))
        }
        return next();
    }
}


//another things which will be used in validation in alot of schemas 
export const isValidObjectId=(value, helpers) => {                                                                                                     //small custom validator to check if the id is object id or not , it will be used alot in schemas , so i put it here as a function and i will use it where i want    
    if (!mongoose.Types.ObjectId.isValid(value)) {
        return helpers.message("Invalid ObjectId");
    }
    return value;
}
//we use it by that , before.. you put this function logic in .custom(****) but i seperated it in a function to use it alot cleanily
// export const hardDeleteCommentSchema = joi.object({
//commentId:joi.string().custom(isValidObjectId).required(),
//})




export const singleFileObj={                                                                                                                                            //the file which will be added by the front must have those eight things , so i will need to validate on each file in the schema by this , so i separated it here to use alot of times cleanily
        fieldname:joi.string().valid("image").required() ,                                                                                                     // take care to make the fieldname image when you upload one photo .  be the same name in the single function
        originalname:joi.string().required() ,                                                                                                                        //each file you will upload will have those 8 things , so i validated on them in this file , and iam validating on the fieldname the front will send to me , in the single image he will pass it to me in post man in a field called image and in multiple images i will pass the second object in validation and the fron will pass to me the images in field called images in post man
        encoding: joi.string().required(), 
        mimetype: joi.string().required(),
        size:joi.number().required() , 
        destination:joi.string().required() ,
        filename: joi.string().required(), 
        path: joi.string().required()
    }

    
    export const multipleFileObj={                                                                                                                                         //the file which will be added by the front must have those eight things , so i will need to validate on each file in the schema by this , so i separated it here to use alot of times cleanily
        fieldname:joi.string().valid("images").required() ,                                                                                                        // take care to make the field images if you will add images in postman (like array function in controller) 
        originalname:joi.string().required() ,
        encoding: joi.string().required(), 
        mimetype: joi.string().required(),
        size:joi.number().required() , 
        destination:joi.string().required() ,
        filename: joi.string().required(), 
        path: joi.string().required()
    }



export default validation;
