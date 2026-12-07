const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const WrapAsync = require("../utils/WrapAsync.js");
const passport = require("passport");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });
const { saveRedirectUrl, isLoggedIn } = require("../middleware.js");
const userController = require("../controllers/users.js");

//Sign up
router
  .route("/signup")
  .get(userController.renderSignUpForm)
  .post(WrapAsync(userController.newUser));


  // Login
router
  .route("/login")
  .get(userController.renderLoginForm)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    userController.login,
  );

  // Logout Route
router.get("/logout", userController.logout);

  // Update Profile Avatar
router.post(
  "/profile/avatar",
  isLoggedIn,
  upload.single("avatar"),
  WrapAsync(userController.updateAvatar)
);

module.exports = router;
