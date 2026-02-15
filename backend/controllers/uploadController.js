const s3 = require("../config/awsConfig");

const { PutObjectCommand,ListObjectsV2Command  } = require("@aws-sdk/client-s3");
const path = require("path");
require("dotenv").config();


// Function to handle file upload
const uploadImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        const fileExtension = path.extname(req.file.originalname);
        const fileName = `image-gallery/${Date.now()}${fileExtension}`;


        // Upload params for S3
        const uploadParams = {
            Bucket: process.env.AWS_BUCKET_NAME,
            Key: fileName,
            Body: req.file.buffer,
            ContentType: req.file.mimetype,
        };

        await s3.send(new PutObjectCommand(uploadParams));

        const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

        res.status(200).json({ message: "File uploaded successfully", url: fileUrl });
    } catch (error) {
        console.error("Upload Error:", error);
        res.status(500).json({ error: "Error uploading file" });
    }
};
const getAllImages = async (req, res) => {
    try {
        const params = {
            Bucket: process.env.AWS_BUCKET_NAME
             ,Prefix: "image-gallery/"
        };

        const data = await s3.send(new ListObjectsV2Command(params));

        if (!data.Contents) {
            return res.status(404).json({ message: "No images found" });
        }

        const imageUrls = data.Contents.map(obj => ({
            url: `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${obj.Key}`
        }));
        
        res.status(200).json({ images: imageUrls });
        
    } catch (error) {
        console.error("Error fetching images:", error);
        res.status(500).json({ error: "Failed to retrieve images" });
    }
};

const { DeleteObjectCommand } = require("@aws-sdk/client-s3");

const deleteImage = async (req, res) => {
    try {
        const { key } = req.params;
        console.log("+++++++deleting image++++++++++")

        if (!key) {
            return res.status(400).json({ error: "Image key is required" });
        }

        const deleteParams = {
            Bucket: process.env.AWS_BUCKET_NAME,
            Key: `image-gallery/${key}`,
        };

        await s3.send(new DeleteObjectCommand(deleteParams));

        res.status(200).json({ message: "Image deleted successfully" });
    } catch (error) {
        console.error("Error deleting image:", error);
        res.status(500).json({ error: "Failed to delete image" });
    }
};

module.exports = { uploadImage, getAllImages, deleteImage };


