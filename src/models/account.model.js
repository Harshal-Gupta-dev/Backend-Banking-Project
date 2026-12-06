const mongoose = require('mongoose');
const ledgerModel = require("../models/ledger.model")
const accountSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: [true, "Account must be present"],
    index: true
  },
  status: {
    type: String,
    enum: {
      values: ["ACTIVE", "FROZEN", "CLOSED"],
      message: "Account can be Active, Frozen or closed"
    },
    default: "ACTIVE"
  },
  currency: {
    type: String,
    required: [true, "currency is required for making an account"],
    default: "INR"
  },
  systemUser:{
    type:Boolean,
    default:false,
    immutable:true,
    select:false
  }
}, {
  timestamps: true
})

accountSchema.index({ user: 1, status: 1 })

accountSchema.methods.getBalance = async function () {

  const getBalance = await ledgerModel.aggregate([
    { $match: { account: this._id } },
    {
      $group: {
        _id: null,
        totalDebit: {
          $sum: {
            $cond: [
              { $eq: ["$type", "DEBIT"] },
              "$amount",
              0
            ]
          }
        },
        totalCredit: {
          $sum: {
            $cond: [
              { $eq: ["$type", "CREDIT"] },
              "$amount",
              0
            ]
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        balance: { $subtract: ["$totalCredit", "$totalDebit"] }
      }
    }
  ])

  if (getBalance.length === 0) {
    return 0
  }

  return getBalance[0].balance

}
const accountModel = mongoose.model("account", accountSchema)





module.exports = accountModel