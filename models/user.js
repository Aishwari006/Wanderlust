const mongoose=require("mongoose")
const Schema=mongoose.Schema
const passportLocalMongoose = require('passport-local-mongoose').default;

//by default here username and passowrd is required so we dont explicitly mention it, and stored by hashing and salting
const userSchema = new Schema({
    email:{
        type:String,
        required:true
    }
});

userSchema.plugin(passportLocalMongoose);
module.exports = mongoose.model('User', userSchema);