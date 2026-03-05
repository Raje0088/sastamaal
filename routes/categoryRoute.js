const express = require("express")
const router = express.Router()
const {createCategory,updateCategory,deleteCategory,getCategory} = require("../controllers/categoryController")

router.post("/create-category",createCategory)
router.put("/update-category/:id",updateCategory)
router.delete("/delete-category/:id",deleteCategory)
router.get("/get-category",getCategory)

module.exports = router