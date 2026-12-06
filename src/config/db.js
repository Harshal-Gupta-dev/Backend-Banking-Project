const mongoose = require("mongoose")

async function  connectToDB() {
   mongoose.connect(process.env.MONGO_URI)
   .then(()=>{
     console.log("Connectd to DB")
   }).catch(err=>{
    console.log(err)
    process.exit(1)
   })
}


module.exports=connectToDB