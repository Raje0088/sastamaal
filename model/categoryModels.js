const mongoose = require("mongoose")

const categorySchema = new mongoose.Schema({
    category:String,
},{timestamps:true})

const categoryModel =  mongoose.model("categoryModel",categorySchema)

module.exports = {categoryModel}