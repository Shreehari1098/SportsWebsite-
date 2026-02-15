const express = require("express");
const multer = require("multer");
const uploadController= require("../controllers/uploadController");

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

router.post("/upload", upload.single("file"), uploadController.uploadImage);

router.get("/upload/viewImages", uploadController.getAllImages);

router.delete("/upload/delete/:key", uploadController.deleteImage);

module.exports = router;
