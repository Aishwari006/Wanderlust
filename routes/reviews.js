const express = require("express");
const router = express.Router({ mergeParams: true }); //then the parameters present in app.js like :id will be accessible here
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { reviewSchema } = require("../schema.js");
const { isLoggedIn, isReviewAuthor } = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");

// validate review
const validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        throw new ExpressError(400, "Send valid data");
    } else {
        next();
    }
};

// Post Review Route
router.post(
    "/", 
    isLoggedIn, 
    validateReview, 
    wrapAsync(reviewController.createReview)
);

// deleting particular reviews
router.delete(
    "/:reviewId", 
    isLoggedIn, 
     isReviewAuthor, // You can add this middleware later to restrict deletion
    wrapAsync(reviewController.destroyReview)
);

module.exports = router;