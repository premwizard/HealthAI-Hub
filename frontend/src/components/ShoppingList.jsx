import React from "react";

const ShoppingList = ({ plan }) => {
  if (!plan || !Array.isArray(plan)) return null;

  // Gather unique ingredients
  const items = [];
  plan.forEach((day) => {
    ["breakfast", "lunch", "dinner", "snacks"].forEach((meal) => {
      if (day.meals?.[meal]?.ingredients) {
        items.push(...day.meals[meal].ingredients);
      }
    });
  });

  const uniqueItems = [...new Set(items)];

  return (
    <div className="mt-8">
      <h3 className="text-2xl font-bold text-gray-800 mb-2">🛒 Shopping List</h3>
      <ul className="list-disc pl-6 text-gray-700">
        {uniqueItems.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
};

export default ShoppingList;
