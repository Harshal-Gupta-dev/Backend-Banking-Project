const transactionModel = require("../models/transaction.model")
const ledgerModel = require("../models/ledger.model")
const accountModel = require("../models/account.model")
const { default: mongoose } = require("mongoose")




/**
 * - Create a new transaction
 * THE 10-STEP TRANSFER FLOW:
 * 1. Validate request
 * 2. Validate idempotency key
 * 3. Check account status
 * 4. Derive sender balance from ledger
 * 5. Create transaction (PENDING)
 * 6. Create DEBIT ledger entry
 * 7. Create CREDIT ledger entry
 * 8. Mark transaction COMPLETED
 * 9. Commit MongoDB session  
 * 10. Send email notification
 */




async function createTransactionController(req, res) {

    // * 1. Validate request
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body

    

    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "fromAccount , toAccount , amount and idempotencyKey are required"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        _id: fromAccount,
    })

    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })

    if (!fromUserAccount || !toUserAccount) {
        return res.status(400).json({
            message: "fromAccount and toUserAccount are required"
        })
    }

    // * 2. Validate idempotency key
    const isTransactionAlreadyExist = await transactionModel.findOne({
        idempotencyKey: idempotencyKey
    })

    if (isTransactionAlreadyExist) {

        if (isTransactionAlreadyExist.status == "COMPLETED") {
            return res.status(200).json({
                message: "Transaction is Already completed"
            })
        }

        if (isTransactionAlreadyExist.status == "PENDING") {
            return res.status(200).json({
                message: "Transaction is still processing"
            })
        }

        if (isTransactionAlreadyExist.status == "FAILED") {
            return res.status(500).json({
                message: "Transaction is Failed"
            })
        }

        if (isTransactionAlreadyExist.status == "REVERSED") {
            return res.status(500).json({
                message: "Transaction was Reversed,Please retry"
            })
        }
    }

    // * 3. Check account status
    if (fromUserAccount.status !== "ACTIVE", toUserAccount.status !== "ACTIVE") {
        return res.status(400).json({
            message: "fromUserAccount and toUserAccount must be active to process transaction"
        })
    }

    // * 4. Derive sender balance from ledger
    const getBalance = await fromUserAccount.getBalance()

    if (getBalance < amount) {
        return res.status(400).json({
            message: "Balance is not sufficient"
        })
    }

    const session = await mongoose.startSession()

    try {
        session.startTransaction()

        const transaction = new transactionModel({
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status: "PENDING"
        })
        await transaction.save({ session })

        // * 6. DEBIT the sender
        await ledgerModel.create([{
            account: fromAccount,
            amount,
            transaction: transaction._id,
            type: "DEBIT"
        }], { session })

        // * 7. CREDIT the receiver
        await ledgerModel.create([{
            account: toAccount,
            amount,
            transaction: transaction._id,
            type: "CREDIT"
        }], { session })

        // * 8. Mark completed
        transaction.status = "COMPLETED"
        await transaction.save({ session })

        // * 9. Commit
        await session.commitTransaction()

        // * 10. Send response
        return res.status(201).json({
            message: "Transaction completed",
            transaction
        })
    } catch (err) {
        if (session.inTransaction()) await session.abortTransaction()
        console.log(err)
        return res.status(500).json({ message: "Transaction failed" })
    } finally {
        session.endSession()
    }
}

async function createInitialTransactionController(req, res) {

    const { toAccount, amount, idempotencKey } = req.body

    if (!toAccount || !amount || !idempotencKey) {
        return res.status(400).json({
            message: "toAccount , amount and idempotencKey are required"
        })
    }

    const toUserAccount = await accountModel.findOne({
        systemUser: true,
        user: req.user._id
    });


    if (!toUserAccount) {
        return res.status(400).json({
            message: "toUserAccount are required"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        systemUser: true,
        user: req.user._id
    })

    if (!fromUserAccount) {
        return res.status(400).json({
            message: "fromUserAccount are required"
        })
    }

    const session = await mongoose.startSession()
    session.startTransaction()

    const transaction = new transactionModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencKey,
        status: "PENDING"
    })

    const debitLedgerEntry = await ledgerModel.create([{
        account: fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT"
    }], { session })

    const creditLedgerEntry = await ledgerModel.create([{
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT"
    }], { session })


    transaction.status = "COMPLETED"
    await transaction.save({ session })

    await session.commitTransaction()
    session.endSession()


    return res.status(201).json({
        message: "Initial Funds transaction completed successfull",
        transaction: transaction
    })
}


module.exports = {
    createTransactionController,
    createInitialTransactionController
}


