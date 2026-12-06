const accountModel = require("../models/account.model")



async function createAccountController(req, res) {

    const user = req.user

    const account = await accountModel.create({
        user: user._id
    })

    return res.status(201).json({
        account,
        message: "Accout has been created"
    })
}

/**
 * @description Controller to get the loggedIn user info 
 */
async function getUserController(req, res) {

    const account = await accountModel.find({
        user: req.user._id
    })



    return res.status(200).json({
        account: account
    })

}

/**
 * @description Controller to get Balance userbalanceAccount
 */
async function getUserBalanceController(req, res) {
    const { accountId } = req.params

    const account = await accountModel.findOne({
        _id : accountId,
        user:req.user._id
    })

    if(!account){
        return res.status(400).json({
            message:"Account not found"
        })
    }

    const balance = await account.getBalance()

    return res.status(200).json({
        accountId:account._id,
        balance:balance
    })

}


module.exports = {
    createAccountController,
    getUserController,
    getUserBalanceController
}