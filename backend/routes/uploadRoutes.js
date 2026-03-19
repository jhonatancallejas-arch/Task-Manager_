// backend/routes/uploadRoutes.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Carpeta uploads absoluta
const uploadDir = path.join(__dirname, "..", "uploads");

// Crear uploads si no existe
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
  console.log("📁 Carpeta uploads creada en:", uploadDir);
}

// Multer storage (usa ruta absoluta)
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadDir);
  },
  filename(req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

// Validación de tipo
function checkFileType(file, cb) {
  const filetypes = /jpg|jpeg|png/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);
  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error("Solo se permiten imágenes (jpg, jpeg, png)"));
  }
}

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => checkFileType(file, cb),
});

// Ruta POST /api/upload
router.post("/", upload.single("image"), (req, res) => {
  try {
    console.log("📸 upload invoked - req.file:", req.file);

    if (!req.file) {
      return res.status(400).json({ message: "No se subió ningún archivo" });
    }

    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${
      req.file.filename
    }`;

    res.status(200).json({
      message: "Imagen subida correctamente",
      imageUrl,
    });
  } catch (err) {
    console.error("❌ Error en upload route:", err);
    res.status(500).json({
      message: "Error interno al subir la imagen",
      error: err.message,
    });
  }
});

module.exports = router;
