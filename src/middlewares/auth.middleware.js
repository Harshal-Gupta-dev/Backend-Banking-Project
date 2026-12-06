const accountModel = require("../models/account.model"); // check your path
const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")
const tokenBlackListModel = require("../models/tokenblacklist.model")

async function authMiddleware(req, res, next) {

    const token = req.cookies.token || req.headers.authrization?.split(" ")[1]


    if (!token) {
        return res.status(401).json({
            message: "unauthorized token,token is missing"
        })
    }


    const istokenBlackListed = await tokenBlackListModel.findOne({
        token
    })

    if (istokenBlackListed) {
        return res.status(401).json({
            message: "unauthorized token token is invalid"
        })
    }

    try {

        const decoded = await jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findById(decoded.id)

        req.user = user

        return next()


    } catch (err) {
        if (err) {
            return res.status(401).json({
                message: "unauthorized token, token is missing "
            })
        }

    }

}




async function authSystemUserMiddleware(req, res, next) {
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized access, token is missing"
        });
    }

    const istokenBlackListed = await tokenBlackListModel.findOne({
        token
    })

    if (istokenBlackListed) {
        return res.status(401).json({
            message: "unauthorized token token is invalid"
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await userModel.findById(decoded.id);

        if (!user) {
            return res.status(403).json({
                message: "Forbidden access, user not found"
            });
        }

        const systemAccount = await accountModel.findOne({
            user: user._id,
            systemUser: true
        });

        if (!systemAccount) {
            return res.status(403).json({
                message: "Forbidden access, not a system user"
            });
        }

        req.user = user;
        return next();
    } catch (err) {
        console.log(err);
        return res.status(401).json({
            message: "Unauthorized access, token is invalid or expired"
        });
    }
}


module.exports = {
    authMiddleware,
    authSystemUserMiddleware
}