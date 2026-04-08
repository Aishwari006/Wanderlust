if(process.env.NODE_ENV!="production"){
    require("dotenv").config()
}
const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");

// Import the Controller
const listingController = require("../controllers/listing.js");
const multer=require("multer")
const {storage}=require("../cloudConfig.js")
const upload=multer({storage})
// Index & Create
router.route("/")
    .get(wrapAsync(listingController.index))
    .post(isLoggedIn,validateListing,upload.single("listing[image]"), wrapAsync(listingController.createListing));

// New Form
router.get("/new", isLoggedIn, listingController.renderNewForm);

// Show, Update, Delete
router.route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(isLoggedIn, isOwner, validateListing, upload.single("listing[image]"),wrapAsync(listingController.updateListing))
    .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));

// Edit Form
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));

module.exports = router;