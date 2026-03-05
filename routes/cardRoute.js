const { addCardProduct, updateCardProduct, deleteCardProduct, getAllCardProduct, searchAllCardProduct, updateCart, getSaveCart, filterCartItem } = require("../controllers/CardItemController")
const { checkout, getAllOrders, getUserOrders, updateOrderStatus } = require("../controllers/orderController")
const { userRegister, userLogin, userLogout, userPageRefresh, getProfile, updateProfile } = require("../controllers/userController")
const { verifyRefreshToken, verifyAccessToken } = require("../middleware/authMiddleware")

const express = require("express")
const router = express.Router()
const multer = require("multer")
const path = require("path")
 
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "../uploads"))
    },

    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now()
        const ext = path.extname(file.originalname)
        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`)
        console.log("yo", `${file.fieldname}-${uniqueSuffix}${ext}`)
    }
})

const upload = multer({ storage: storage })


router.post("/create", upload.single("image"), addCardProduct)
router.put("/update-prod/:id", upload.single("image"), updateCardProduct)
router.delete("/delete/:id", deleteCardProduct)
router.get("/get-prod", getAllCardProduct)
router.get("/search", searchAllCardProduct)
router.get("/filter-prod", filterCartItem)
// Checkout endpoint
router.post("/checkout", checkout)
// Orders endpoints
router.get("/orders", getAllOrders)
router.get("/user-orders", getUserOrders)
router.put("/orders/:id/status", updateOrderStatus)


// ===============cart save and get route===================

router.put("/update-cart", verifyAccessToken, updateCart)
router.get("/get-cart", verifyAccessToken, getSaveCart)

// =============Profile Routes=====================
router.get("/get-profile", verifyAccessToken, getProfile)
router.put("/update-profile", verifyAccessToken, updateProfile)


// =============User Login Routes=====================
router.post("/register", userRegister)
router.post("/login", userLogin)
router.post("/logout", verifyRefreshToken, userLogout)
router.get("/refresh", verifyRefreshToken, userPageRefresh)

module.exports = router