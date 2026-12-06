const express = require("express")
const cookieParser = require("cookie-parser");
const app = express();


app.use(express.json())
app.use(cookieParser())  



const authRoute = require("./routes/auth.routes");
const accountRouter= require("./routes/account.routes")
const transactionRoute = require("./routes/transaction.routes")


app.get("/",(req,res)=>{
    console.log("ledger is working properly")
})

app.use("/api/auth",authRoute)
app.use("/api/account",accountRouter)
app.use("/api/transcation",transactionRoute)

module.exports=app  