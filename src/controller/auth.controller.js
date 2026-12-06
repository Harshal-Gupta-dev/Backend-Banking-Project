const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const sendEmail = require("../services/email.service")
const tokenBlackListModel = require("../models/tokenblacklist.model")

/**
 * @name RegisterUserController
 * @description Register Controller which take email and password to registered a new user
*/
async function registerUserController(req, res) {

    const { email, username, password } = req.body

    const isUserAlreadyExist = await userModel.findOne({
        $or: [{ email, username }]
    })

    if (isUserAlreadyExist) {
        return res.status(409).json({
            message: "User Already Exist with this Email Id"
        })
    }

    // const hash = await bcrypt.hash(password, 10)

    const user = await userModel.create({
        email: email,
        username: username,
        password: password,
    })


    const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    res.cookie("token", token)


    res.status(200).json({
        message: "user registered",
        user: {
            id: user._id,
            email,
            username
        }
    })


    // await se ndEmail.sendRegistrationEmail(user.email,user.username)

}

/**
 * @name loginUserController
 * @description Login controller by using Email and password
 */

async function loginUserController(req, res) {

    const { email, password } = req.body

    const user = await userModel.findOne({ email })

    if (!user) {
        return res.status(400).json({
            message: "User not found"
        })
    }

    const isvalidPassword = await user.comparePassword(password)

    if (isvalidPassword) {
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )


        res.cookie("token", token)


        res.status(200).json({
            message: "User Succesfully logged in",
            user: {
                id: user._id,
                email: user.email,
                username: user.username
            }
        })
    }
}
/**
 * @description User logout controller
 */
async function logoutUserController(req, res) {
    const token = req.cookies.token || req.headers.authrization?.split(" ")[1]

    if (!token) {
        return res.status(400).json({
            message: "Token not found"
        })
    }

    res.cookie("token", "")

    await tokenBlackListModel.create({
        token: token
    })

    res.status(200).json({
        message:"User logged out successfully"
    })

}
module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController
}

