import React, { useState } from "react";
import axios from "axios";

const IdentifyForm = () => {
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [response, setResponse] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setResponse(null);

    if (!email && !phoneNumber) {
      setError("Please enter at least email or phone number");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post("http://localhost:3001/identify", {
        email: email || null,
        phoneNumber: phoneNumber || null,
      });

      setResponse(res.data.contact);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch data from backend");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h2>Identity Reconciliation</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="text"
          placeholder="Enter Phone Number"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Processing..." : "Identify"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {response && (
        <div className="result">
          <h3>Response</h3>
          <p><strong>Primary ID:</strong> {response.primaryContatctId}</p>
          <p><strong>Emails:</strong> {response.emails.join(", ")}</p>
          <p><strong>Phones:</strong> {response.phoneNumbers.join(", ")}</p>
          <p>
            <strong>Secondary IDs:</strong>{" "}
            {response.secondaryContactIds.length > 0
              ? response.secondaryContactIds.join(", ")
              : "None"}
          </p>
        </div>
      )}
    </div>
  );
};

export default IdentifyForm;