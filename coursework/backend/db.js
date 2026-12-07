
const mongoose = require("mongoose");
const Patient = require("./Patient");

async function connectDB() {
    await mongoose.connect(process.env.MONGO_URI);
    await Patient.init();

    console.log("MongoDB connected successfully");
    console.log("Database:", mongoose.connection.name);
    console.log("Collection:", Patient.collection.name);
    console.log("Total patients:", await Patient.countDocuments());
}

module.exports = connectDB;
