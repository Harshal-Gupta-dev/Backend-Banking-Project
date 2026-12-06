const express = require("express")
const accountController = require("../controller/account.controller")
const authMiddleware = require("../middlewares/auth.middleware")


const router = express.Router()


/**@method -POST api/account
 * @description api to create an account 
 * @access protected
 */

router.post("/",authMiddleware.authMiddleware,accountController.createAccountController)

/**
 * @method -Get api/account
 * @description api to get an account 
 * @access protected
 */

router.get("/",authMiddleware.authMiddleware,accountController.getUserController)

/**
 * @method -Get api/account/balance/:accountid
 * @description create api to fetch the user account balance
 * @access protected
 */

router.get("/balance/:accountId",authMiddleware.authMiddleware,accountController.getUserBalanceController)







module.exports=router