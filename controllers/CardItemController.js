const { cardModel } = require("../model/cardItem")
const { userModel } = require("../model/userModel")
const cloudinary = require("../config/cloudinary")
const fs = require("fs"); // ✅ ADD THIS


const addCardProduct = async (req, res) => {
    try {
        const { title, description, qty, price, category } = req.body;
        let imageData = {}

        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: "products",
            })

            fs.unlinkSync(req.file.path);

            imageData = {
                image: result.secure_url,
                imagePublicId: result.public_id,
            }
        }
        const cartResult = await cardModel.create({
            imgUrl_db: imageData.image,
            imagePublicId_db: imageData.imagePublicId,
            title_db: title,
            description_db: description,
            qty_db: qty,
            price_db: price,
            category_db: category,
        })

        res.status(201).json({ message: "Product added Successfully", result: cartResult })
    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal error", err: err.message })
    }
}
// const addCardProduct = async (req, res) => {
//     try {
//         const { title, description, qty, price, category } = req.body;
//         // console.log("img",  title, description, qty, price,req.file)
//         const img = `/uploads/${req.file.filename}`
//         console.log("img", img)
//         const result = await cardModel.create({
//             imgUrl_db: img,
//             title_db: title,
//             description_db: description,
//             qty_db: qty,
//             price_db: price,
//             category_db: category,
//         })

//         res.status(200).json({ message: "Product added Successfully", result })
//     } catch (err) {
//         console.log("internal error", err)
//         res.status(500).json({ message: "internal error", err: err.message })
//     }
// }
const updateCardProduct = async (req, res) => {
    try {
        const id = req.params.id;
        const { title, description, qty, price, category } = req.body;

        const product = await cardModel.findById({ _id: id })
        if (!product) return res.status(404).json({ message: "Product not found" })

        let imageData = {
            image: product.imgUrl_db,
            imagePublicId: product.imagePublicId_db,
        }

        if (req.file) {
            if (product.imagePublicId_db) {
                await cloudinary.uploader.destroy(product.imagePublicId_db)
            }
            const uploadImage = await cloudinary.uploader.upload(req.file.path, {
                folder: "products",
            })

            fs.unlinkSync(req.file.path)

            imageData = {
                image: uploadImage.secure_url,
                imagePublicId: uploadImage.public_id,
            };
        }

        const result = await cardModel.findOneAndUpdate(
            { _id: id },
            {
                $set: {
                    title_db: title,
                    description_db: description,
                    qty_db: qty,
                    price_db: price,
                    category_db: category,
                    imgUrl_db: imageData.image,
                    imagePublicId_db: imageData.imagePublicId,
                }
            },
            { new: true },
        )
        res.status(200).json({ message: "Card Updated Successfully", result })
    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal error", err: err.message })
    }
}
// const updateCardProduct = async (req, res) => {
//     try {
//         const id = req.params.id;
//         const { title, description, qty, price, category } = req.body;
//         const img = `/uploads/${req.file.filename}`
//         const result = await cardModel.findOneAndUpdate(
//             { _id: id },
//             {
//                 $set: {
//                     imgUrl_db: img,
//                     title_db: title,
//                     description_db: description,
//                     qty_db: qty,
//                     price_db: price,
//                     category_db: category,
//                 }
//             },
//             { new: true },
//         )
//         res.status(200).json({ message: "Card Updated Successfully", result })
//     } catch (err) {
//         console.log("internal error", err)
//         res.status(500).json({ message: "internal error", err: err.message })
//     }
// }
const deleteCardProduct = async (req, res) => {
    try {
        const id = req.params.id;

        const product = await cardModel.findById(id);
        if (!product) return res.status(404).json({ message: "Product not found" });
        if (product.imagePublicId_db) {
            await cloudinary.uploader.destroy(product.imagePublicId_db)
        }
        const result = await cardModel.findOneAndDelete({ _id: id })
        res.status(200).json({ message: "Product deleted successfully", result })
    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal error", err: err.message })
    }
}
// const deleteCardProduct = async (req, res) => {
//     try {
//         const id = req.params.id;
//         const result = await cardModel.findOneAndDelete({ _id: id })
//         res.status(200).json({ message: "Product deleted successfully", result })
//     } catch (err) {
//         console.log("internal error", err)
//         res.status(500).json({ message: "internal error", err: err.message })
//     }
// }
const getAllCardProduct = async (req, res) => {
    try {
        const result = await cardModel.find()
        res.status(200).json({ message: "Product fetched successfully", result })

    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal error", err: err.message })
    }
}
const searchAllCardProduct = async (req, res) => {
    try {
        const { imgUrl, title, description, qty, lessprice, moreprice } = req.body;
        let filters = {}
        if (title) filters.title_db = { $regex: title, $options: "i" }
        if (description) filters.description_db = { $regex: description, $options: "i" }
        if (lessprice || moreprice) {
            filters.price_db = {}
            if (lessprice) filters.price_db.$gte = lessprice
            if (moreprice) filters.price_db.$lte = moreprice
        }
        const result = await cardModel.find(filters)
        res.status(200).json({ message: "Product fetched successfully", result })

    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal error", err: err.message })
    }
}

const updateCart = async (req, res) => {
    try {
        const { cart } = req.body
        const email = req.user.email;
        // console.log("email",email,cart)
        const user = await userModel.findOneAndUpdate({ email: email },
            {
                $set: {
                    cart: cart
                }
            },
            { new: true }
        )
        res.status(200).json({ message: "Cart updated", result: user.cart });
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Error updating cart" });
    }
}

const getSaveCart = async (req, res) => {
    try {
        const email = req.user.email;
        const user = await userModel.findOne({ email: email }).populate("cart.productId")
        res.status(200).json({ message: "cart found", user })
    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal eror", err: err.message })
    }
}

const filterCartItem = async (req, res) => {
    try {
        const { searchInput } = req.query;
        let filters = {}
        if (searchInput) {
            filters.$or = [
                { title_db: { $regex: searchInput, $options: "i" } },
                { description_db: { $regex: searchInput, $options: "i" } },
                { category_db: { $regex: searchInput, $options: "i" } },
            ]
        }
        console.log("filter",filters,searchInput)
        const result = await cardModel.find(filters)
        res.status(200).json({ message: "filter data", result })
    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal eror", err: err.message })

    }
}
module.exports = { addCardProduct, updateCardProduct, deleteCardProduct, getAllCardProduct, searchAllCardProduct, updateCart, getSaveCart,filterCartItem }