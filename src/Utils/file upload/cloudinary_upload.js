//here also are the same , we use multer to parse the form data and save the uploaded files in device temporary in temp file after that we upalod it to cloudinary and take the link of it and save it in the database
import multer , { diskStorage} from 'multer';

export const cloudUpload=()=>{

    // 1- diskstorage to save the file temporary in temp file in my device and after it , it will be uploaded to cloudinary
    let storage = diskStorage({})
    
    //2-file filter .. to make filteration on the file uploaded , to revoke him to only upload images not any other files , and when you call cb    it takes tow parameters , if there is an error , it takes the error and false =>that means that the file wont be upoaded , and if every thing is ok, it takes null (no error) and true , so the file will be uploaded
    const fileFilter=(req,file,cb)=>{
        if(!file.mimetype.startsWith("image/")){
            return cb(new Error("Only images are allowed",{cause:400}),false)
        }
        cb(null,true)
    }

    //3-using multer
    let multerUpload=multer({storage,fileFilter})
    return multerUpload
}
