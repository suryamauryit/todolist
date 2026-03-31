// const express = require("express");
// const cors = require("cors");
// const cookieParser = require("cookie-parser");

// const authRoutes = require("./routes/auth.routes");
// const protect = require("./middleware/auth.middleware");
// const app = express();

// app.use(
//   cors({
//     origin: process.env.CLIENT_URL,
//     credentials: true,
//   })
// );

// app.use(express.json());
// app.use(cookieParser());

// app.get("/api/protected", protect, (req, res) => {
//   res.status(200).json({
//     message: "You are authorized",
//     user: req.user,
//   });
// });

// app.use("/api/auth", authRoutes);

// module.exports = app;


const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);

module.exports = app;