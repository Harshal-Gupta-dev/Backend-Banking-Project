const express = require("express")
const TransactionController =  require("../controller/transaction.controller")
const authMiddleware = require("../middlewares/auth.middleware")
const router = express.Router()



/**
 * @description api to initiate transaction 
 * @access protected
 */
router.post("/",authMiddleware.authMiddleware,TransactionController.createTransactionController)


/**
 * @method Post -api/transaction
 * @description Creating initial transaction 
 */

router.post("/system/initial-funds",authMiddleware.authSystemUserMiddleware, TransactionController.createInitialTransactionController)

module.exports= router