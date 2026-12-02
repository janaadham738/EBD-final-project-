const mongoose = require("mongoose");

// Connects to MongoDB Atlas using the connection string in .env
const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
};

module.exports = connectDB;
