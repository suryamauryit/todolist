//This file is used for JWT token generation in Node.js / Express backend.
//JSON Web Token

const jwt = require("jsonwebtoken"); //This imports the jsonwebtoken package.   “This user is already logged in.”

const generateAccessToken = (userId) => {   //👉 “This function creates an access token for a user.”
  return jwt.sign({ userId }, process.env.JWT_ACCESS_SECRET, {  //
    expiresIn: process.env.ACCESS_TOKEN_EXPIRES,
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES,
  });
};
//jwt.sign() → create token
//jwt.verify() → verify token
//jwt.decode() → read token payload

module.exports = {
  generateAccessToken,
  generateRefreshToken,
};