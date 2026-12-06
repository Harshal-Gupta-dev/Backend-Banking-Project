const express = require("express")
const authController = require("../controller/auth.controller")

const router = express()


/**@method -post api/auth/register
 * @description Register Route to register new user
 * @access Public
 */


router.post("/register", authController.registerUserController)
/**@method -post api/auth/login
 * @description Login Route to logged in the user by Email and pasword
 * @access Public
 */
router.post("/login", authController.loginUserController)



/**
 * @method -post api/auth/logout
 * @description logging out user 
 * @access Protected
 */

router.post("/logout", authController.logoutUserController)


module.exports = router 