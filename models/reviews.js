const mongoose=require("mongoose")
const { schema } = require("./listing")

const Schema=mongoose.Schema

const reviewsSchema=new Schema({
    comment:String,
    rating:{
        type:Number,
        min:1,
        max:5
    },
    createdAt:{
        type:Date,
        default:Date.now()
    },
    author: {
        type: Schema.Types.ObjectId,
        ref: "User" // Link the review to a User
    }
})

const Reviews=new mongoose.model("Reviews",reviewsSchema)
module.exports=Reviews