const { categoryModel } = require("../model/categoryModels")

const createCategory = async (req, res) => {
    try {
        const { category } = req.body;
        // console.log("dy",req.body)
        const result = await categoryModel.create({
            category: category,
        })
        res.status(201).json({ message: "Category created Successfully", result })
    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal error", err: err.message })
    }
}
const updateCategory = async (req, res) => {
    try {
        const id = req.params.id;
        const { category } = req.body;
        console.log("dy", id)
        const result = await categoryModel.findByIdAndUpdate(
            { _id: id },
            {
                $set: {
                    category: category,
                }
            },
            { new: true })
        res.status(200).json({ message: "Category updated Successfully", result })
    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal error", err: err.message })
    }
}
const deleteCategory = async (req, res) => {
    try {
        const id = req.params.id;
        const result = await categoryModel.findByIdAndDelete({ _id: id })
        res.status(200).json({ message: "Category deleted Successfully", result })
    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal error", err: err.message })
    }
}
const getCategory = async (req, res) => {
    try {
        const result = await categoryModel.find()
        res.status(200).json({ message: "Category get Successfully", result })
    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal error", err: err.message })
    }
}

module.exports = { createCategory, updateCategory,deleteCategory ,getCategory}     