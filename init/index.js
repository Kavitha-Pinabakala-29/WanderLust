const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

//Database
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
main()
    .then(() => {
        console.log("connected to DB");
    })
    .catch(err => {
        console.log(err);
    });

async function main(){
    await mongoose.connect(MONGO_URL);
}

//Function
const initDB = async()=>{
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj)=> ({
        ...obj, 
        owner: "697b7eb43521988a8047dba5",
        geometry: {
            type: "Point",
            coordinates: [0, 0]   // 🌍 default dummy coords
        }
    }));
    await Listing.insertMany(initData.data);
    console.log("data was initialized");
};
//func call
initDB();
