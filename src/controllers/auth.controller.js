const bcrypt = require("bcryptjs"); //hash password during register . Imports bcryptjs package.
const jwt = require("jsonwebtoken");    //Imports jsonwebtoken package.
const User = require("../models/User"); //To talk to MongoDB users collection.
// const redis = require("../config/redis"); //To store and validate refresh token quickly. 👉 “Used to store and manage refresh tokens in Redis.”
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/generateTokens"); //👉 “Used to generate JWT tokens after login.”

// Helper functions
const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const isStrongPassword = (password) => {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#()_\-+=])[A-Za-z\d@$!%*?&^#()_\-+=]{8,}$/.test(password);
};

// REGISTER
const register = async (req, res) => { //👉 “This function handles new user registration.”
  try {
    let { name, email, password } = req.body;

    name = name?.trim();
    email = email?.trim().toLowerCase();

    // validations
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (name.length < 2 || name.length > 50) {
      return res.status(400).json({
        message: "Name must be between 2 and 50 characters",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "Invalid email format",
      });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters and include uppercase, lowercase, number, and special character",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) { //Search MongoDB for existing user with same email. 
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10); //👉 “Encrypt password before storing.”

    const user = await User.create({    //👉 “Save new user in database.”
      name,
      email,
      password: hashedPassword,
    });

    return res.status(201).json({   //Return success response after registration.
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({   //👉 “If something breaks, send generic server error.”
      message: "Internal server error",
    });
  }
};

// LOGIN
const login = async (req, res) => {     //👉 “This function handles user login.”
  try {
    let { email, password } = req.body; 

    email = email?.trim().toLowerCase();    //👉 “Read login data and clean email.” 

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email }); //👉 “Find the user trying to log in.”

    // Generic error message (no user enumeration)
    if (!user) {
      return res.status(401).json({ //Means Unauthorized
        message: "Invalid email or password",   //👉 “If email not found, don’t reveal it — just say invalid credentials.”
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);  //

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // const accessToken = generateAccessToken(user._id);  //Create short-lived access token.Protected API calls.
    // const refreshToken = generateRefreshToken(user._id);
const accessToken =generateAccessToken(user)
const refreshToken = generateRefreshToken(user)
    // Save refresh token in DB
    user.refreshToken = refreshToken;
    await user.save();

    // Save refresh token in Redis too (for quick validation)
    // await redis.set(
    //   `refresh:${user._id}`,
    //   refreshToken,
    //   "EX",
    //   7 * 24 * 60 * 60
    // );

    // Store refresh token in HTTP-only cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login successful",
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// REFRESH TOKEN
const refreshAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh token missing",
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
      return res.status(401).json({
        message: "Invalid or expired refresh token",
      });
    }

    const user = await User.findById(decoded.userId);

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({
        message: "Invalid refresh token",
      });
    }

    // const redisToken = await redis.get(`refresh:${user._id}`);

    // if (!redisToken || redisToken !== refreshToken) {
    //   return res.status(401).json({
    //     message: "Refresh token expired or invalidated",
    //   });
    // }

    const newAccessToken = generateAccessToken(user._id);

    return res.status(200).json({
      accessToken: newAccessToken,
    });
  } catch (error) {
    console.error("Refresh Token Error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// LOGOUT
const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

        const user = await User.findById(decoded.userId);

        if (user) {
          user.refreshToken = null;
          await user.save();
        }

        // await redis.del(`refresh:${decoded.userId}`);
      } catch (error) {
        // Ignore invalid token during logout
      }
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout Error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = {
  register,
  login,
  refreshAccessToken,
  logout,
};