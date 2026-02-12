import { v2 as cloudinary } from "cloudinary";
//THIS IS THE CONFIGURATION FOR THE ACOUNT OF THE CLOUDINARY YOU UPLOADING ON  (LINKE WITH THE ACOUNT ) =>THOSE CONFIGURATION CAN BE USED IN EACH PROJECT AND YOU CAN GET THEM VERY EASILY ON CLOUDINARY WEBSITE
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY,
    api_secret:process.env.API_SECRET
})

export default cloudinary