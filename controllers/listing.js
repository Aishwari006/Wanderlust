const Listing = require("../models/listing");
const axios = require("axios");
// Index Route
module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};

// Render New Form
module.exports.renderNewForm = (req, res) => {
    res.render("listings/createListing.ejs");
};

// Show Route
module.exports.showListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id).populate("reviews").populate("owner");
    if (!listing) {
        req.flash("error", "Listing doesn't exist");
        return res.redirect("/listings");
    }
    res.render("listings/individualListing.ejs", { listing });
};

// Create Route
module.exports.createListing = async (req, res, next) => {
    let url=req.file.path
    let filename=req.file.filename
    const { location } = req.body.listing;
    // Free Geocoding using OpenStreetMap
const response = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`, {
    headers: {
        'User-Agent': 'Wanderlust_App_Student_Project/1.0 (codebid.team115@gmail.com)'
    }
});    const lat = response.data[0].lat;
    const lon = response.data[0].lon
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id; // Important: assign the logged-in user
    newListing.image={filename,url}
    // Store in GeoJSON format
    newListing.geometry = {
        type: "Point",
        coordinates: [lon, lat] // Longitude first!
    };
       await newListing.save();
    req.flash("success", "New Listing created");
    res.redirect("/listings");
};

// Render Edit Form
module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing doesn't exist");
        return res.redirect("/listings");
    }
    res.render("listings/updateListing.ejs", { listing });
};

// Update Route
module.exports.updateListing = async (req, res) => {
    const { id } = req.params;
    let listing=await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }
    req.flash("success", "Listing updated");
    res.redirect("/listings");
};

// Delete Route
module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing deleted");
    res.redirect("/listings");
};