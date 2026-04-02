//This file is used for JWT token generation in Node.js / Express backend.
//JSON Web Token

const jwt = require("jsonwebtoken"); //This imports the jsonwebtoken package.   “This user is already logged in.”


// ✅ Access Token
const generateAccessToken = (user) => {//👉 “This function creates an access token for a user.”
  return jwt.sign(
    { id: user._id },   // 🔥 FIXED
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES || "15m",
    }
  );
};

// ✅ Refresh Token
const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },   // 🔥 FIXED
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES || "7d",
    }
  );
};
//jwt.sign() → create token
//jwt.verify() → verify token
//jwt.decode() → read token payload

module.exports = {
  generateAccessToken,
  generateRefreshToken,
};