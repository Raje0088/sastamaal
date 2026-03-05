const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    address: String,
    refreshToken: {
        type: String,
    },
    cart:[{
        productId:{type:mongoose.Schema.Types.ObjectId, ref:"cardModel"},
        qty:{type:Number,default:1},
    }]
})

const userModel = mongoose.model("userModel", userSchema);

module.exports = { userModel };