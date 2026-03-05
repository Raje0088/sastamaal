const { orderModel } = require("../model/order");

// Simulate payment gateway success and create order
const checkout = async (req, res) => {
  try {
    const { email,items, paymentMode } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "No items provided" });
    }
    if (!paymentMode) {
      return res.status(400).json({ message: "Payment mode is required" });
    }

    const total = items.reduce((sum, i) => sum + i.price_db * i.qty, 0);

    const order = await orderModel.create({
      items: items.map((i) => ({
        productId: i._id,
        title_db: i.title_db,
        qty: i.qty,
        price_db: i.price_db,
      })),
      customer:email,
      total,
      paymentMode,
      status: "pending",
      transactionId: `TXN-${Date.now()}`,
    });

    return res.status(200).json({ message: "Payment successful", order });
  } catch (err) {
    console.log("internal error", err);
    return res.status(500).json({ message: "internal error", err: err.message });
  }
};

// Get all orders
const getAllOrders = async (req, res) => {
  try {
    const orders = await orderModel.find().sort({ createdAt: -1 });
    return res.status(200).json({ orders });
  } catch (err) {
    console.log("internal error", err);
    return res.status(500).json({ message: "internal error", err: err.message });
  }
};
const getUserOrders = async (req, res) => {
  try {
    const {email} = req.query;
    const orders = await orderModel.find({customer:email}).sort({ createdAt: -1 });
    return res.status(200).json({ orders });
  } catch (err) {
    console.log("internal error", err);
    return res.status(500).json({ message: "internal error", err: err.message });
  }
};

// Update order status (pending/done/cancel)
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowed = ["pending", "done", "cancel"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const order = await orderModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found" });
    return res.status(200).json({ message: "Status updated", order });
  } catch (err) {
    console.log("internal error", err);
    return res.status(500).json({ message: "internal error", err: err.message });
  }
};

module.exports = { checkout, getAllOrders,getUserOrders, updateOrderStatus }