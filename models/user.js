const mongoose = require("mongoose");
const Schema = mongoose.Schema;
//const passportLocalMongoose = require("passport-local-mongoose"); -> giving error, so use .default
const passportLocalMongoose = require("passport-local-mongoose").default; //implements pbkdf2 hashing algo //implements hashing and salting of passwords internally
//passport-local-mongoose will automatically add username and password fields and some methods to UserSchema 
//therefore no need to define them explicitly

// console.log("passportLocalMongoose type:", typeof passportLocalMongoose);

const userSchema = new Schema({
    email:{
        type: String,
        required: true
    },
});

userSchema.plugin(passportLocalMongoose);//adds username, password fields and some methods to userSchema
module.exports = mongoose.model("User", userSchema);