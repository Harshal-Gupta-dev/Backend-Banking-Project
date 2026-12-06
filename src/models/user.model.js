const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

const userModelSchema = new mongoose.Schema({
    email: {
        type: String,
        unique: [true, "Email already Exist"],
        required: true,
        lowercase: true,
        trim: true,
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "please fill data in this format"]
    },
    username: {
        type: String,
        minlength: 3,
    },
    password: {
        type: String,
        required: true,
        minlength: 3,
    }
}, {
    timestamps: true
})



userModelSchema.pre("save", async function () {

    if (!this.isModified("password")) {
        return
    }

    const hash = await bcrypt.hash(this.password, 10)
    this.password = hash
    return

})

userModelSchema.methods.comparePassword = async function (password) {

    return await bcrypt.compare(password, this.password)

}

const userModel = mongoose.model("user", userModelSchema)
module.exports = userModel
