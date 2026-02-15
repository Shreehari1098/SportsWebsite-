const express = require("express");
const router = express.Router();
const { updateProfile, getProfile, uploadCertificate,getCertificates, upload } = require("../controllers/profileController");

router.put("/:id", updateProfile);
router.get("/:id", getProfile);
router.get("/certificates/:id", getCertificates);
router.post("/upload-certificate", upload.single("certificate"), uploadCertificate);

module.exports = router;
