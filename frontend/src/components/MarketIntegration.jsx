import React from "react";

const MarketIntegration = () => {
  const handleOrder = () => {
    // Placeholder for real API integration
    alert("Redirecting to Instamart / BigBasket (Coming Soon 🚀)");
  };

  return (
    <div className="mt-6">
      <button
        onClick={handleOrder}
        className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
      >
        🛍 Order via Instamart
      </button>
    </div>
  );
};

export default MarketIntegration;
