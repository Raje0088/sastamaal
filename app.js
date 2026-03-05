const express = require("express");
const app = express()
const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config({ debug: false, override: false });
const cardRoute = require("./routes/cardRoute")
const categoryRoute = require("./routes/categoryRoute")
const cors = require("cors")
const path = require("path");
const cookieParser = require("cookie-parser");


connectDB()
app.use(cors({
    origin: ["http://localhost:5173",
         "http://localhost:5174", 
         "https://multi-product-ecommerce.vercel.app",
         "https://multi-product-ecommerce-n27i4e1dk-rajs-projects-6dbc04ab.vercel.app"],
    credentials: true,
}))
app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname,"build")))

app.get("/",(req,res)=>{
    res.sendFile(path.join(__dirname,"build","index.html"))
})

app.use("/user", cardRoute)
app.use("/category", categoryRoute)


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("Server running on  port 3000")
})