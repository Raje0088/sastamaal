const  mongoose = require("mongoose")

const connectDB =async()=>{
    try{
         await mongoose.connect(process.env.MONGODB_URL)
         console.log("DB connected Successfully")
        }catch(err){
            console.log("internal error",err)
            console.log("DB NOT connected")
    }
}
module.exports = connectDB 