import multer , {diskStorage} from "multer";
import { nanoid } from "nanoid";
//this was for saving the image on my device(or on the same server) and take the path of it and save it in the database =>(not commonly used ) but know it to understand
export const availableTypes={
    images:["image/png","image/jpeg"],
    files:["application/pdf"]
}


export const upload=(validTypes)=>{
    //diskStorage => save the file in the device
    const storage= diskStorage({destination:"uploads",filename:(req,file,cb)=>{
        console.log({file}) //uploaded file
        cb(null,nanoid()+"__"+file.originalname)
    }})


    //fileFilter , to filter the recieved files
    const fileFilter=function(req,file,cb){
        if(!validTypes.includes(file.mimetype)){
            return cb(new Error("invalid format , only pictures valid"),false)
        }
        return cb(null,true)
    }

    //multer
    const multerUpload=multer({storage,fileFilter});
    return multerUpload;
    //multerUpload is an object which includes alot of functions like  singe , fields , array , any , none , all these functions return express middleware , so you can put it in the pipe line in the controller
}