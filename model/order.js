const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "cardModel" },
  title_db: { type: String, required: true },
  qty: { type: Number, required: true },
  price_db: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema(
  {
    customer:{type:String},
    items: { type: [orderItemSchema], required: true },
    total: { type: Number, required: true },
    paymentMode: { type: String, enum: ["UPI", "CARD", "COD"], required: true },
    status: { type: String, enum: ["pending", "done", "cancel"], default: "pending" },
    transactionId: { type: String },
  },
  { timestamps: true }
);

const orderModel = mongoose.model("orderModel", orderSchema);

module.exports = { orderModel };