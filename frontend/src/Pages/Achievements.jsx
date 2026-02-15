import React, { useEffect, useState } from "react";
import axios from "axios";
import "../components/Achievements.css";

const Achievements = () => {
    const [certificates, setCertificates] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploadMessage, setUploadMessage] = useState("");
    const [previewUrl, setPreviewUrl] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const userId = 1; // 🔹 Replace with dynamic user_id if needed

    // ✅ Fetch all certificates on page load
    useEffect(() => {
        fetchCertificates();
    }, []);

    // ✅ Function to get all certificates for a specific user
    const fetchCertificates = async () => {
        try {
            const response = await axios.get(`/api/profile/certificates/${userId}`);
            setCertificates(response.data.achievements || []);
        } catch (error) {
            console.error("❌ Error fetching certificates:", error);
            setError("Failed to load certificates.");
        } finally {
            setLoading(false);
        }
    };

    // ✅ Handle file selection & show preview
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setSelectedFile(file);

        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // ✅ Upload certificate to S3
    const handleUpload = async () => {
      if (!selectedFile) {
          alert("Please select a certificate file to upload.");
          return;
      }
  
      const formData = new FormData();
      formData.append("certificate", selectedFile);
      formData.append("user_id", userId);
  
      console.log("📤 Sending FormData:", formData);
  
      try {
          const response = await axios.post(
              "/api/profile/upload-certificate",
              formData,
              { headers: { "Content-Type": "multipart/form-data" } }
          );
  
          console.log("✅ Upload Successful:", response.data);
          setUploadMessage("Certificate uploaded successfully! ✅");
  
          fetchCertificates();
      } catch (error) {
          console.error("❌ Upload Error:", error.response ? error.response.data : error.message);
          setUploadMessage("Error uploading certificate ❌");
      }
  };
  
    return (
        <div className="achievements">
            <h2>Achievements</h2>

            {loading && <p>Loading certificates...</p>}
            {error && <p className="error">{error}</p>}

            {/* ✅ Display certificates if available */}
            {certificates.length > 0 ? (
                <div className="certificate-gallery">
                    {certificates.map((cert, index) => (
                        <img
                            key={index}
                            src={cert.image_url}
                            alt={`Certificate ${index + 1}`}
                            className="certificate-img"
                        />
                    ))}
                </div>
            ) : (
                <p>No certificates found. You can upload one below. 📤</p> // ✅ Message instead of empty div
            )}

            {/* ✅ Upload Section is always available */}
            <div className="upload-section">
                <h3>Upload New Certificate</h3>

                {previewUrl && (
                    <img src={previewUrl} alt="Preview" className="preview-img" />
                )}

                <input type="file" accept="image/*" onChange={handleFileChange} />
                <button onClick={handleUpload}>Upload</button>

                {uploadMessage && <p>{uploadMessage}</p>}
            </div>
        </div>
    );
};

export default Achievements;
