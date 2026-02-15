import { useState, useEffect } from "react";
import axios from "axios";
import "../components/ImageGallery.css";

const API_BASE_URL = "/api/upload";

const ImageGallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/viewImages`);
      setImages(response.data.images || []);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching images:", err);
      setError("Failed to load images.");
      setLoading(false);
    }
  };

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert("Please select a file before uploading!");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await axios.post(API_BASE_URL, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setImages([...images, { url: response.data.url }]);
    } catch (error) {
      console.error("Upload Error:", error);
      alert("Failed to upload image. Please try again.");
    }
  };

  const handleSelectImage = (imageUrl) => {
    setSelectedImage(imageUrl === selectedImage ? null : imageUrl);
  };

  const handleDeleteImage = async () => {
    if (!selectedImage) {
      alert("Please select an image to delete first!");
      return;
    }

    try {
      // Extract the key from the URL (everything after 'image-gallery/')
      const key = selectedImage.split('image-gallery/')[1];
      
      await axios.delete(`${API_BASE_URL}/delete/${key}`);
      
      // Remove the deleted image from the state
      setImages(images.filter(img => img.url !== selectedImage));
      setSelectedImage(null);
      alert("Image deleted successfully!");
    } catch (error) {
      console.error("Delete Error:", error);
      alert(`Failed to delete image: ${error.response?.data?.error || error.message}`);
    }
  };

  return (
    <>
      <div className="app-title">Photo Gallery</div>
      <div className="gallery-container">
        <h1>Upload Your Images Here</h1>

        <div className="upload-section">
          <input
            type="file"
            onChange={handleFileChange}
            className="file-input"
            accept="image/*"
          />
          <button onClick={handleUpload} className="upload-button">
            Upload Image
          </button>
        </div>

        {selectedImage && (
          <button 
            onClick={handleDeleteImage} 
            className="delete-button"
          >
            Delete Selected Image
          </button>
        )}

        {loading ? (
          <p className="loading-info">Loading images...</p>
        ) : error ? (
          <p className="error-info">{error}</p>
        ) : (
          <div className="image-grid">
            {images.map((img, index) => (
              <div 
                key={index} 
                className={`image-card ${selectedImage === img.url ? 'selected' : ''}`}
                onClick={() => handleSelectImage(img.url)}
              >
                <img
                  src={img.url}
                  alt={`Gallery item ${index}`}
                  className="gallery-image"
                />
                {selectedImage === img.url && (
                  <div className="selected-overlay">Selected</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default ImageGallery;