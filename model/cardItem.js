const mongoose = require("mongoose")

const cardSchema = new mongoose.Schema({
    imgUrl_db:String,
    imagePublicId_db:String,
    title_db:String,
    description_db:String,
    price_db:Number,
    qty_db:Number,
    category_db:String,
},{timestamps:true})

const cardModel = mongoose.model("cardModel",cardSchema)

module.exports = {cardModel}