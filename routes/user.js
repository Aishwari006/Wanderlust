const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");

// Import the Controller
const userController = require("../controllers/user.js");

// Signup Routes
router.route("/signup")
    .get(userController.renderSignupForm)
    .post(saveRedirectUrl, wrapAsync(userController.signup));

// Login Routes
router.route("/login")
    .get(userController.renderLoginForm)
    .post(
        saveRedirectUrl, 
        passport.authenticate("local", { 
            failureRedirect: "/login", 
            failureFlash: true 
        }), 
        wrapAsync(userController.login)
    );

// Logout Route
router.get("/logout", userController.logout);

module.exports = router;