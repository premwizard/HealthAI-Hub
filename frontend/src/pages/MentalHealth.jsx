import React, { useState } from "react";
import axios from "axios";

const MentalHealth = () => {
  const [image, setImage] = useState(null);
  const [symptoms, setSymptoms] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Image upload
  const handleFileChange = (e) => {
    setImage(e.target.files[0]);
    setResult(null);
    setError("");
  };

  const handleImageSubmit = async () => {
    if (!image) {
      setError("Please select an image.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("image", image);

    try {
      const response = await axios.post("http://localhost:5005/predict-mental", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError("Image prediction failed.");
    }

    setLoading(false);
  };

  // Text-based prediction
  const handleTextSubmit = async () => {
    if (!symptoms.trim()) {
      setError("Please enter symptoms.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post("http://localhost:5005/predict-mental-text", {
        symptoms
      });

      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError("Text prediction failed.");
    }

    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 700, margin: "30px auto", padding: "20px" }}>
      <h2>Mental Health Analysis</h2>

      <section style={cardSection}>
        <h4>🔵 Upload Image for Emotion Analysis</h4>
        <input type="file" accept="image/*" onChange={handleFileChange} />
        <button onClick={handleImageSubmit} style={buttonStyle}>
          {loading ? "Analyzing..." : "Submit Image"}
        </button>
      </section>

      <section style={cardSection}>
        <h4>🟢 Enter Symptoms for Mental Risk Analysis</h4>
        <textarea
          rows="4"
          placeholder="e.g., feeling sad, loss of interest, trouble sleeping"
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          style={textareaStyle}
        />
        <button onClick={handleTextSubmit} style={buttonStyle}>
          {loading ? "Analyzing..." : "Submit Symptoms"}
        </button>
      </section>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {result && (
        <div style={resultBox}>
          <h3>🧠 Analysis Result</h3>
          {result.source === "image" && (
            <>
              <p><strong>Emotion:</strong> {result.emotion}</p>
              <p><strong>Mental State:</strong> {result.mental_state}</p>
              <p><strong>Advice:</strong></p>
              <p>{result.advice}</p>
            </>
          )}
          {result.source === "text" && (
            <>
              <p><strong>Emotion:</strong> {result.emotion}</p>
              <p><strong>Risk Level:</strong> {result.risk_level}</p>
              <p><strong>Confidence:</strong> {result.confidence}%</p>
              <p><strong>Summary:</strong> {result.summary}</p>
              <p><strong>Recommended Action:</strong> {result.recommended_action}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
};

const buttonStyle = {
  padding: "10px 15px",
  fontSize: "15px",
  backgroundColor: "#007bff",
  color: "#fff",
  border: "none",
  borderRadius: "5px",
  marginTop: "10px",
  cursor: "pointer"
};

const cardSection = {
  marginBottom: "20px",
  padding: "15px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  background: "#f7f7f7"
};

const textareaStyle = {
  width: "100%",
  padding: "10px",
  fontSize: "15px",
  borderRadius: "5px",
  border: "1px solid #ccc",
  marginTop: "8px",
  marginBottom: "8px"
};

const resultBox = {
  marginTop: "20px",
  padding: "20px",
  border: "1px solid #ccc",
  borderRadius: "10px",
  backgroundColor: "#eaf4ff"
};

export default MentalHealth;
