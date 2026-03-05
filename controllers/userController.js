const { userModel } = require("../model/userModel")
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");

const generateRefreshToken = (userData) => {
    return jwt.sign(
        { email: userData.email },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: "7d" }
    )
}

const generateAccessToken = (userData) => {
    return jwt.sign(
        { email: userData.email },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" }
    )
}

const userRegister = async (req, res) => {
    try {
        const { name, email, address, password } = req.body;
        const isExist = await userModel.findOne({ email: email });
        if (isExist) return res.status(409).json({ message: "Email already exist. Please Login!" });

        const hashPassword = await bcrypt.hash(password, 10);
        const result = await userModel.create({
            name: name,
            email: email,
            address: address,
            password: hashPassword,
        })
        res.status(201).json({
            message: "Registeration completed successfully",
            user: { email: result.email, name: result.name }
        })
    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal error", err: err.message })
    }
}

const userLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const userExist = await userModel.findOne({ email: email })
        if (!userExist) return res.status(401).json({ message: "Invalid email" })

        const isMatch = await bcrypt.compare(password, userExist.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid password" });
        }

        const accessToken = generateAccessToken(userExist);
        const refreshToken = generateRefreshToken(userExist);

        userExist.refreshToken = refreshToken;
        await userExist.save();

        const isProd = process.env.NODE_ENV === "production";

        res.cookie("E_token", refreshToken, {
            httpOnly: true,
            secure: isProd,       // ✅ true in production (Render / Vercel)
            sameSite: isProd ? "none" : "lax", // ✅ cross-site cookie
        });


        res.status(200).json({
            message: "Login successful",
            accessToken,
            user: {
                email: userExist.email
            }
        })

    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ messsage: "internal error", err: err.message })
    }
}

const userLogout = async (req, res) => {
    try {
        const refreshToken = req.cookies.E_token;
        // console.log("----->", refreshToken)
        await userModel.updateOne({ refreshToken: refreshToken },
            { $set: { refreshToken: "" } }
        )
        res.clearCookie("E_token");
        res.status(200).json({ message: "Logout sucesssfully" })
    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal error", err: err.message })
    }
}

const userPageRefresh = async (req, res) => {
    try {

        const newAccessToken = generateAccessToken(req.user)
        // console.log("newAccessToen",newAccessToken)
        res.status(200).json({
            accessToken: newAccessToken,
            user: {
                email: req.user.email
            }
        })

    } catch (err) {
        console.log("internal error", err)
        res.status(500).json({ message: "internal error", err: err.message })
    }
}

// NEW: Get current user profile (name, email, address)
const getProfile = async (req, res) => {
    try {
        const email = req.user.email;
        const user = await userModel.findOne({ email }, "name email address");
        if (!user) return res.status(404).json({ message: "User not found" });
        const accessToken = generateAccessToken(user);
        return res.status(200).json({ user, accessToken });
    } catch (err) {
        console.log("internal error", err);
        return res.status(500).json({ message: "internal error", err: err.message });
    }
}

// NEW: Update user profile (name, email, address) and rotate tokens if email changes
const updateProfile = async (req, res) => {
    try {
        const currentEmail = req.user.email;
        const { name, email, address } = req.body;

        const user = await userModel.findOne({ email: currentEmail });
        if (!user) return res.status(404).json({ message: "User not found" });

        // If email is changing, ensure uniqueness
        if (email && email !== currentEmail) {
            const exist = await userModel.findOne({ email });
            if (exist) return res.status(409).json({ message: "Email already in use" });
            user.email = email;
        }

        if (name) user.name = name;
        if (address) user.address = address;

        await user.save();
        // issuing new fresh token because to reflext any change done in email
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);
        user.refreshToken = refreshToken;

        await user.save();

        const isProd = process.env.NODE_ENV === "production";

        res.cookie("E_token", refreshToken, {
            httpOnly: true,
            secure: isProd,       // ✅ true in production (Render / Vercel)
            sameSite: isProd ? "none" : "lax", // ✅ cross-site cookie
        });



        return res.status(200).json({
            message: "Profile updated",
            accessToken,
            user: { name: user.name, email: user.email, address: user.address }
        });
    } catch (err) {
        console.log("internal error", err);
        return res.status(500).json({ message: "internal error", err: err.message });
    }
}

module.exports = { userRegister, userLogin, userLogout, userPageRefresh, getProfile, updateProfile }