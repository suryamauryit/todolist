//👉 Define all authentication-related API routes.
const express = require("express"); //This imports the Express framework.Because routing is handled by Express.
const {
  register,
  login,
  refreshAccessToken,
  logout,
} = require("../controllers/auth.controller");  //👉 “Bring Express into this file.”👉 “Bring Express into this file.”

const router = express.Router();    //This creates a new Express Router object.

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshAccessToken);
router.post("/logout", logout);

module.exports = router;