const Listing = require("../models/listing");

const DEFAULT_IMAGE_URL =
  "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?auto=format&fit=crop&w=800&q=60";

const CATEGORY_KEYWORDS = {
  Rooms: /loft|apartment|brownstone|room|suite|studio/i,
  "Iconic Cities": /city|new york|tokyo|amsterdam|boston|miami|los angeles|dubai|florence/i,
  Mountain: /mountain|cabin|alps|aspen|banff|ski|chalet|montana|lake tahoe/i,
  Castles: /castle|historic|palace|villa|tuscany|scotland/i,
  "Amazing pools": /pool|oasis|infinity|maldives|bali|phuket|beach|villa/i,
  Camping: /camp|treehouse|cabin|safari|lodge|forest|nature/i,
  Farms: /farm|cottage|cotswolds|countryside|vineyard/i,
  Arctic: /arctic|ski|snow|alps|chalet|aspen|verbier|mountain/i,
  Domes: /dome|island|eco|treehouse|overwater/i,
  New: /modern|new|art deco|luxury|penthouse/i,
};

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function geocodeLocation(location) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        location
      )}&limit=1`,
      {
        headers: {
          "User-Agent": "WanderLust/1.0",
        },
      }
    );
    if (!response.ok) return null;
    const data = await response.json();
    if (Array.isArray(data) && data.length > 0) {
      return {
        type: "Point",
        coordinates: [parseFloat(data[0].lon), parseFloat(data[0].lat)],
      };
    }
  } catch (err) {
    console.log("Geocoding warning:", err.message);
  }
  return null;
}

// Index page with search, category, price range, and sort
module.exports.index = async (req, res) => {
  const { q = "", category = "", minPrice = "", maxPrice = "", sort = "" } = req.query;
  const conditions = [];

  const trimmedQ = q.trim();
  if (trimmedQ) {
    const qRegex = new RegExp(escapeRegex(trimmedQ), "i");
    conditions.push({
      $or: [{ title: qRegex }, { location: qRegex }, { country: qRegex }],
    });
  }

  if (category && category !== "All" && category !== "Trending") {
    const keywordRegex = CATEGORY_KEYWORDS[category];
    if (keywordRegex) {
      conditions.push({
        $or: [
          { category },
          { title: keywordRegex },
          { description: keywordRegex },
          { location: keywordRegex },
        ],
      });
    } else {
      conditions.push({ category });
    }
  }

  const priceFilter = {};
  if (minPrice !== "" && !Number.isNaN(Number(minPrice))) {
    priceFilter.$gte = Number(minPrice);
  }
  if (maxPrice !== "" && !Number.isNaN(Number(maxPrice))) {
    priceFilter.$lte = Number(maxPrice);
  }
  if (Object.keys(priceFilter).length > 0) {
    conditions.push({ price: priceFilter });
  }

  const filter = conditions.length > 0 ? { $and: conditions } : {};

  let query = Listing.find(filter);
  if (sort === "price_asc") {
    query = query.sort({ price: 1 });
  } else if (sort === "price_desc") {
    query = query.sort({ price: -1 });
  } else if (sort === "newest") {
    query = query.sort({ _id: -1 });
  }

  const allListings = await query;

  res.render("listings/index.ejs", {
    allListings,
    selectedCategory: category || "All",
    searchQuery: trimmedQ,
    minPrice,
    maxPrice,
    sortBy: sort,
  });
};

// New page
module.exports.new = (req, res) => {
  res.render("listings/new.ejs");
};

// Show page
module.exports.show = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing you requested does not exist!");
    return res.redirect("/listings");
  }
  res.render("listings/show.ejs", { listing });
};

// Create route
module.exports.create = async (req, res) => {
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;

  if (req.file) {
    newListing.image = { url: req.file.path, filename: req.file.filename };
  } else if (!newListing.image || !newListing.image.url) {
    newListing.image = { url: DEFAULT_IMAGE_URL, filename: "listingimage" };
  }

  const geometry = await geocodeLocation(req.body.listing.location);
  newListing.geometry = geometry || { type: "Point", coordinates: [77.209, 28.6139] };

  await newListing.save();
  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};

// Edit route
module.exports.edit = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested does not exist!");
    return res.redirect("/listings");
  }
  let orignalImageUrl = listing.image.url;
  orignalImageUrl = orignalImageUrl.replace("/upload", "/upload/h_300,w_250");
  res.render("listings/edit.ejs", { listing, orignalImageUrl });
};

// Update Route
module.exports.update = async (req, res) => {
  let { id } = req.params;
  const existing = await Listing.findById(id);
  if (!existing) {
    req.flash("error", "Listing you requested does not exist!");
    return res.redirect("/listings");
  }

  const updateData = { ...req.body.listing };
  if (req.file) {
    updateData.image = { url: req.file.path, filename: req.file.filename };
  } else {
    updateData.image = existing.image;
  }

  if (
    req.body.listing.location &&
    req.body.listing.location !== existing.location
  ) {
    const geometry = await geocodeLocation(req.body.listing.location);
    if (geometry) {
      updateData.geometry = geometry;
    }
  }

  await Listing.findByIdAndUpdate(id, updateData, { runValidators: true });
  req.flash("success", "Listing Updated!");
  res.redirect(`/listings/${id}`);
};

// Delete route
module.exports.delete = async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};
