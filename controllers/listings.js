const Listing = require("../models/listing");
//geocoding-------------
module.exports.createListing = async (req, res, next) => {
  const location = req.body.listing.location;

  const geoResponse = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`,
    {
      headers: {
        "User-Agent": "WanderLust-App" // IMPORTANT
      }
    }
  );

  const geoData = await geoResponse.json();

  if (!geoData.length) {
    req.flash("error", "Invalid location");
    return res.redirect("/listings/new");
  }

  const listing = new Listing(req.body.listing);

  listing.geometry = {
    type: "Point",
    coordinates: [
      parseFloat(geoData[0].lon),
      parseFloat(geoData[0].lat)
    ]
  };

  // image (already working for you)
  listing.image = {
    url: req.file.path,
    filename: req.file.filename
  };

  listing.owner = req.user._id;
  await listing.save();

  req.flash("success", "New Listing Created!");
  res.redirect(`/listings/${listing._id}`);
};

//geocoding-------------

module.exports.index=async (req,res)=>{
    const allListings = await Listing.find({});
    res.render("listings/index.ejs",{allListings});
};

module.exports.renderNewForm = (req,res)=>{
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req,res)=>{
    let {id}= req.params;
    const listing = await Listing.findById(id)
    .populate({
        path:"reviews", 
        populate:{
            path:"author"
        },
    })
    .populate("owner");
    if(!listing){
        req.flash("error","Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    console.log(listing);
    res.render("listings/show.ejs",{listing});
};

module.exports.createListing = async(req,res,next)=>{
    // geocoding-----------
        // 🧭 NOMINATIM GEOCODING (NO MAPBOX)
    const { location, country } = req.body.listing;

    // 🔑 THIS IS THE MAGIC LINE
    const fullLocation = `${location}, ${country}`;

    const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullLocation)}`,
        {
            headers: {
                "User-Agent": "WanderLust-App"
            }
        }
    );

    const geoData = await response.json();

    if (!geoData.length) {
        req.flash("error", "Invalid location");
        return res.redirect("/listings/new");
    }

    const newListing = new Listing(req.body.listing);

    newListing.geometry = {
        type: "Point",
        coordinates: [
            parseFloat(geoData[0].lon),
            parseFloat(geoData[0].lat)
        ]
    };
    //geocoding---------------
    let url = req.file.path || req.file.url || req.file.secure_url;
    let filename = req.file.filename || req.file.public_id;
    
    // const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = {url, filename};
    await newListing.save();
    req.flash("success","New Listing Created!");
    res.redirect("/listings");

    // console.log(listing.geometry);
};

module.exports.renderEditForm = async (req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url
    originalImageUrl = originalImageUrl.replace("/upload","/upload/w_250");
    res.render("listings/edit.ejs",{listing, originalImageUrl});
};

module.exports.updateListing = async (req,res)=>{
    // geocoding----------
const { location, country } = req.body.listing;
    const fullLocation = `${location}, ${country}`;

    // Geocode new location
    const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullLocation)}`,
        { headers: { "User-Agent": "WanderLust-App" } }
    );
    const geoData = await response.json();

    if (!geoData.length) {
        req.flash("error", "Invalid location");
        return res.redirect(`/listings/${req.params.id}/edit`);
    }

    // Find the listing
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    // Update listing fields
    Object.assign(listing, req.body.listing);

    // Update geometry
    listing.geometry = {
        type: "Point",
        coordinates: [
            parseFloat(geoData[0].lon),
            parseFloat(geoData[0].lat)
        ]
    };
    //geocoding---------------
      // Update image if new file
    if (req.file) {
        const url = req.file.path || req.file.url || req.file.secure_url;
        const filename = req.file.filename || req.file.public_id;
        listing.image = { url, filename };
    }

    // Save all changes
    await listing.save();

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${req.params.id}`);


    // if(!req.body.listing){
    //     throw new ExpressError(400,"Send valid data for listing");//400-Bad Request
    // }
    // let {id} = req.params;
    // let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing});

    // if(typeof req.file !== "undefined"){
    //     let url = req.file.path || req.file.url || req.file.secure_url;
    //     let filename = req.file.filename || req.file.public_id;
    //     listing.image = {url, filename};
    //     await listing.save();
    // }
    // req.flash("success","Listing Updated!");
    // res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req,res)=>{
    let {id} = req.params;
    let deleteListing = await Listing.findByIdAndDelete(id);
    console.log(deleteListing);
    req.flash("success","Listing Deleted !");
    res.redirect("/listings");
};


