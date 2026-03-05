const jwt = require("jsonwebtoken");
const {userModel} = require("../model/userModel")

const verifyAccessToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.sendStatus(401);
    }
    const token = authHeader.split(" ")[1]

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, decoded) => {
        if (err) return res.sendStatus(403);

        req.user = decoded;
        next();
    })
}

const verifyRefreshToken = async (req, res, next) => {
    try {
        const refreshToken = req.cookies.E_token;
        // console.log("refreshToekn",refreshToken)
        if (!refreshToken) return res.status(401).json({ message: "Refresh token not found" })

        const user = await userModel.findOne({ refreshToken: refreshToken })
        if (!user) return res.status(403).json({ message: "Invalid token" })

        jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET,
            (err, decoded) => {
                if (err) return res.status(403).json({ message: "Invalid refresh token" })

                req.user = user;
                req.refreshDecoded = decoded;
                next()
            }
        )

    } catch (err) {
        console.log("refresh middleware error", err);
        res.status(500).json({ message: "internal error in refresh middleware", err: err.message });
    }
}

module.exports = { verifyAccessToken ,verifyRefreshToken}