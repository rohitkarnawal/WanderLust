const User = require("../models/user");



//Render form
module.exports.renderSignUpForm = (req, res) => {
  res.render("users/signup.ejs");
}

// render Login 
  module.exports.renderLoginForm = (req, res) => {
  res.render("users/login.ejs");
}


//New User SignUp
module.exports.newUser = async (req, res, next) => {
    try {
      let { username, email, password } = req.body;
      const newUser = new User({ email, username });
      const registeredUser = await User.register(newUser, password);
      console.log(registeredUser);
      req.login(registeredUser, (err) => {
        if (err) {
          return next(err);
        }
        req.flash("success", "Welcome to Wanderlust");
        res.redirect("/listings");
      });
    } catch (err) {
      req.flash("error", err.message);
      res.redirect("/signup");
    }
  }

// Login form

module.exports.login =  async (req, res) => {
    req.flash("success", "Welcome back to Wanderlust");
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
  };

  // Logout
  module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash("success", "You are logged out now");
    res.redirect("/listings");
  });
};

// Update Profile Avatar (Custom Upload or Anime Preset)
module.exports.updateAvatar = async (req, res) => {
  const ALLOWED_PRESETS = /^\/images\/avatars\/avatar-[1-6]\.svg$/;
  const redirectBack = req.get("Referer") || "/listings";

  if (req.file) {
    await User.findByIdAndUpdate(req.user._id, {
      avatar: { url: req.file.path, filename: req.file.filename },
    });
    req.flash("success", "Profile photo updated!");
  } else if (req.body.presetAvatar && ALLOWED_PRESETS.test(req.body.presetAvatar)) {
    await User.findByIdAndUpdate(req.user._id, {
      avatar: { url: req.body.presetAvatar, filename: "preset-anime" },
    });
    req.flash("success", "Anime avatar updated!");
  } else {
    req.flash("error", "Please select an avatar or upload a valid image.");
  }

  res.redirect(redirectBack);
};