if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;//for storing session in db instead of memory(which is not recommended for production)
//import MongoStore from "connect-mongo";(even better modern syntax (Only if you're using ES modules))
const flash = require("connect-flash");//npm i express-session //npm i connect-flash
const passport = require("passport");//for authentication
const LocalStrategy = require("passport-local");//for username-password authentication strategy
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

//Database
// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust"; //our local db
const dbUrl = process.env.ATLASDB_URL; //cloud mongodb atlas

main()
    .then(() => {
        console.log("connected to DB");
    })
    .catch(err => {
        console.log(err);
    });

async function main(){
    // await mongoose.connect(MONGO_URL); //for local(sys) db
    await mongoose.connect(dbUrl); //cloud mongodb atlas
}

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

const store = MongoStore.create({
    mongoUrl:dbUrl,
    crypto:{
        secret: process.env.SECRET,
    },
    touchAfter:24*60*60,//time period in seconds, after which session will be updated in db (if there is no change in session data) //to avoid too many updates to db
});

store.on("error", (err)=>{
    console.log("ERROR in MONGO SESSION STORE",err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expries : Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge : 7 * 24 * 60 * 60 * 1000,
        httpOnly:true,
    },
};

//Root path
// app.get("/", (req,res)=>{
//     res.send("This is root path");
// });


app.use(session(sessionOptions) );
app.use(flash());
//for passport - authentication
app.use(passport.initialize());
app.use(passport.session());//Persist login sessions //a web application that needs the ability to identify users as they browse from page to page. This series of requests and responses, each associated with the same user,is known as a session.
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());//how to store user in session
passport.deserializeUser(User.deserializeUser());//how to get user from session

//Middleware to pass flash messages to all templates
app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

// app.get("/demouser", async (req,res)=>{
//     let fakeUser = new User({
//         email:"std@gmail.com",
//         username:"std"
//     });

//     let registeredUser = await User.register(fakeUser,"helloworld");
//     res.send(registeredUser);
// });

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);

//Handling Express Errors
//should write app.all("*",(req,res,next)=>{...})
//but it doesnt work for new version 
//therefore for all paths use app.use ad no need to mention path
//it directly considers all paths (which are not given before)
app.use((req, res, next)=>{
    next(new ExpressError(404,"Page Not Found"));
});

//Middleware error handling
app.use((err,req,res,next)=>{
    let {statusCode = 500, message = "Something went wrong!"} = err;
    res.status(statusCode).render("error.ejs",{ message });
    // res.status(statusCode).send(message);
});

//Start server
app.listen(8080, ()=>{
    console.log("server listening to port 8080");
});
