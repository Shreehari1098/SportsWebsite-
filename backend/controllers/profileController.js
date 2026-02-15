const {User} = require("../config/database.js");
const {Achievement} = require("../config/database.js");
const { PutObjectCommand } = require("@aws-sdk/client-s3");
const multer = require("multer");
require("dotenv").config();
const s3 = require("../config/awsConfig");

const storage = multer.memoryStorage();
const upload = multer({ storage });

// ======================== ✅ Update Profile ========================
const updateProfile = async (req, res) => {
    console.log("🔄 Updating profile...");

    const { fullName, userId, dob, department, semester } = req.body;

    try {
        if (!fullName && !dob && !department && !semester) {
            return res.status(400).json({ message: "No fields provided for update" });
        }

        if (fullName && !/^[A-Za-z\s]+$/.test(fullName.trim())) {
            return res.status(400).json({ message: "Invalid name. Name should contain only alphabets and spaces." });
        }

        let formattedDob = dob ? new Date(dob).toISOString().split("T")[0] : null;

        const user = await User.findOne({ where: { user_id: userId } });
        if (!user) return res.status(404).json({ message: "User does not exist" });

        await User.update(
            { name: fullName, date_of_birth: formattedDob, branch: department, semester },
            { where: { user_id: userId } }
        );

        res.status(200).json({ message: "✅ User profile updated successfully" });

    } catch (error) {
        console.error("❌ Error updating profile:", error);
        res.status(500).json({ message: "Error while updating profile", error });
    }
};

// ======================== ✅ Get Profile ========================
const getProfile = async (req, res) => {
    console.log("🟢 Fetching profile...");

    try {
        
        const { id } = req.params;
        console.log(id);
        if (!id || isNaN(id)) {
            return res.status(400).json({ error: "Invalid user ID" });
        }

        const user = await User.findByPk(id);
        if (!user) return res.status(404).json({ error: "User not found" });

        res.status(200).json({
            userId: user.user_id,
            fullName: user.name,
            email: user.email,
            dob: user.date_of_birth,
            department: user.branch,
            semester: user.semester
        });

    } catch (error) {
        console.error("❌ Error fetching user:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

// ======================== ✅ Upload Certificate ========================
const uploadCertificate = async (req, res) => {
    console.log("🟢 Uploading certificate...");

    try {
        if (!req.file) {
            console.error("❌ No file received in request.");
            return res.status(400).json({ error: "No file uploaded" });
        }

        const { user_id } = req.body;

        if (!user_id || isNaN(user_id)) {
            console.error("❌ Invalid user ID:", user_id);
            return res.status(400).json({ error: "Invalid user ID" });
        }

        // ✅ Step 1: Check if the user exists
        const userExists = await User.findOne({
            where: { user_id },
            raw: true
        });

        if (!userExists) {
            console.error(`❌ User with ID ${user_id} does not exist.`);
            return res.status(400).json({ error: `User with ID ${user_id} does not exist. Please create the user first.` });
        }

        // ✅ Step 2: Upload file to S3
        const fileName = `achievements/${Date.now()}-${req.file.originalname}`;
        console.log("📂 File Name:", fileName);

        const uploadParams = {
            Bucket: process.env.AWS_BUCKET_NAME,
            Key: fileName,
            Body: req.file.buffer,
            ContentType: req.file.mimetype,
        };

        console.log("🚀 Uploading to S3...");
        await s3.send(new PutObjectCommand(uploadParams));
        console.log("✅ Upload successful!");

        // ✅ Step 3: Generate file URL
        const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
        console.log("🌐 File URL:", fileUrl);

        // ✅ Step 4: Insert into `achievements` table
        const newAchievement = await Achievement.create({
            user_id,
            image_url: fileUrl,
        });

        console.log("✅ Certificate saved to database!");

        res.status(201).json({ message: "✅ Uploaded successfully", achievement: newAchievement });

    } catch (error) {
        console.error("❌ Upload Error:", error);
        res.status(500).json({ error: "Error uploading achievement", details: error.message });
    }
};

// ======================== ✅ Get Certificates by User ID ========================
const getCertificates = async (req, res) => {
    console.log("🟢 Fetching certificates...");

    try {
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({ error: "Invalid user ID" });
        }

        const userCertificates = await Achievement.findAll({ where: { user_id: id } });

        if (userCertificates.length === 0) {
            return res.status(404).json({ message: "No certificates found for this user." });
        }

        res.status(200).json({ achievements: userCertificates });

    } catch (error) {
        console.error("❌ Error fetching certificates:", error);
        res.status(500).json({ error: "Failed to retrieve certificates" });
    }
};


module.exports = { updateProfile, getProfile, uploadCertificate,getCertificates, upload };
