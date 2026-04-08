if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}
const express = require("express")
const app = express()
const mongoose = require("mongoose")
// const Listing = require("./models/listing.js")
// const Reviews=require("./models/reviews.js")
const dbUrl = process.env.ATLASDB_URL
const path = require("path")
const methodOverride = require("method-override") //you have to npm install this
const ejsMate = require("ejs-mate")
const wrapAsync = require("./utils/wrapAsync.js")
const ExpressError = require("./utils/ExpressError.js")
// const {listingSchema}=require("./schema.js")
// const {reviewSchema}=require("./schema.js")
const listingRouter = require("./routes/listing.js")
const reviewRouter = require("./routes/reviews.js")
const userRouter = require("./routes/user.js")
const session = require("express-session") //only development
const MongoStore=require("connect-mongo").default //for production
const flash = require("connect-flash")
const passport = require("passport")
const LocalStrategy = require("passport-local")
const User = require("./models/user.js")

main().
    then(() => {
        console.log("Connected to DB")
    })
    .catch((err) => {
        console.log(err);
    })

async function main() {
    await mongoose.connect(dbUrl);

}

app.set("view engine", "ejs")
app.set("views", path.join(__dirname, "views"))
app.use(express.static(path.join(__dirname, "public")))
app.use("/uploads", express.static(path.join(__dirname, "uploads")))
app.use(express.urlencoded({ extended: true }))
app.use(methodOverride("_method"))
app.engine("ejs", ejsMate)

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600,
});
store.on("error",(err)=>{
    console.log("error in mongo session store",err)
})
sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    //we can set a time till when our cookie will be valid. for eg after that we'll automatically get logged out. //date.now return time in millisec
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000, //after 1 week it'll expire
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true  //to prevent cross scripting attacks
    }
}
app.use(session(sessionOptions))
app.use(flash())
app.use(passport.initialize())
app.use(passport.session())
passport.use(new LocalStrategy(User.authenticate()))

//we need to store the username , password in the session so that i dont have to login again and again so use serialize and deserialize
passport.serializeUser(User.serializeUser())
passport.deserializeUser(User.deserializeUser())

app.use((req, res, next) => {
    //you can only access locals in ejs template
    res.locals.success = req.flash("success")
    res.locals.error = req.flash("error")
    res.locals.currUser = req.user
    next()
})
app.get("/", (req, res) => {
    res.redirect("/listings")
})

app.use("/listings", listingRouter)
app.use("/listings/:id/reviews", reviewRouter)
app.use("/", userRouter)
//pass validateListing as middleware



// app.get("/testListing", wrapAsync(async (req, res) => {
//     let sampleListing = new Listing({
//         title: "My new Home",
//         description: "By the Bay",
//         price: 800000
//     })
//     await sampleListing.save()
//     console.log("sample saved");
//     res.send("saved listing")
// }))

//lets throw a new express error, if wrong route entered then this...
app.all("*path", (req, res, next) => {
    next(new ExpressError(404, "Page not found"))
})
//our error handling middleware , suppose price is abcd and not a number then this will handle it
app.use((err, req, res, next) => {
    let { status = 500, message = "Error occured" } = err
    res.status(status).render("error.ejs", { err })
})
const port = process.env.PORT || 8080;

app.listen(port, () => {
    console.log(`App listening on port ${port}`);
})