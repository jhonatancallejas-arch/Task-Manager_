const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    console.log("URI desde .env:", uri);

    if (!uri) {
      throw new Error(
        "❌ No se encontró la variable MONGO_URI en el archivo .env"
      );
    }

    await mongoose.connect(uri);
    console.log("✅ MongoDB conectado correctamente");
  } catch (error) {
    console.error("❌ Error al conectar a MongoDB:", error);
  }
};

module.exports = connectDB;
