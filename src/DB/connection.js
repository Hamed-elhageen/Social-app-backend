//i use mongoose (ODM) =>object document mapper , which make me write javascript instead of mongodb                                                           write documents as object (object document mapper)
import mongoose from "mongoose";

const connectDB=async()=>{
    await  mongoose.connect(process.env.DATABASE_LINK).then(()=>{                                                                                               //also here to connect to the database it takes time , so it will return promise =>promise to get the data later
        console.log("connected to the database successfully")
    }).catch((error)=>{
        console.log("Failed to connect to the database  because :" + error.message)
    })
}
export default connectDB;