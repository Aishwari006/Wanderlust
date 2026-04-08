const mongoose=require("mongoose")
const Reviews=require("./reviews")
const Schema=mongoose.Schema

const listingSchema=new Schema({
    title:{
        type:String,
        required :true,
    },
    description:String,
    image:{
        filename:{
            type:String,
        },
        url:{
            type:String,
            default:"https://unsplash.com/photos/blue-tiled-building-with-stairs-and-tree-7Wk3JkfoiCw",
        set: (v) => v===""? "https://unsplash.com/photos/blue-tiled-building-with-stairs-and-tree-7Wk3JkfoiCw":v,
        },
        
    },
    price:Number,
    location:String,
    country:String,
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User",
    },
    reviews:[
        {
            type:Schema.Types.ObjectId,
            ref:"Reviews",
        }
    ],
    geometry: {
        type: {
            type: String, 
            enum: ['Point'], // 'geometry.type' must be 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
        }
    }
})

//if i delete any listing directly then all associated reviews will get deleted from the database
//mongoose middleware
listingSchema.post("findOneAndDelete",async(listing)=>{
    if(listing.reviews.length){ //means the data has sone orders then delete the oorders also
        let res=await Reviews.deleteMany({_id:{$in:listing.reviews}})
        console.log(res)
    }
})
const Listing=mongoose.model("Listing",listingSchema)

module.exports=Listing