const mongoose = require("mongoose");// to connect mongo db

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);//This is the main connection line
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);
    process.exit(1);//This is the main connection line
  }
};

module.exports = connectDB;//This exports the connectDB function so it can be used in another file.