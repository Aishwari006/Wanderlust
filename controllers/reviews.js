const Listing = require("../models/listing");
const Reviews = require("../models/reviews");

// Create Review
module.exports.createReview = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    let newReview = new Reviews(req.body.review);
    
    // Assign the author of the review (optional but recommended)
    newReview.author = req.user._id; 
    
    listing.reviews.push(newReview);
    
    await newReview.save();
    await listing.save();
    
    req.flash("success", "New review created");
    res.redirect(`/listings/${listing.id}`);
};

// Delete Review
module.exports.destroyReview = async (req, res) => {
    let { id, reviewId } = req.params;
    
    // Deleting particular reviews
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Reviews.findByIdAndDelete(reviewId);
    
    req.flash("success", "Review deleted");
    res.redirect(`/listings/${id}`);
};