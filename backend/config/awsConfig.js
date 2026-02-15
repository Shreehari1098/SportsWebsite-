require("dotenv").config();
const { S3Client } = require("@aws-sdk/client-s3");

// ✅ Configure AWS S3 Client
const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID, // Ensure these match .env
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

console.log("✅ S3 Client initialized successfully");

module.exports = s3;