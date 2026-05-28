import React from "react";

const MealPlan = ({ plan }) => {
  if (!plan || !Array.isArray(plan)) return null;

  return (
    <div className="space-y-6">
      {plan.map((day, idx) => {
        // Extract meals safely
        const { meals } = day || {};
        if (!meals) return null;

        // Collect meals in order
        const orderedMeals = [];

        if (meals.breakfast) orderedMeals.push({ type: "breakfast", ...meals.breakfast });

        // Collect dynamic snacks (snack1, snack2, snacks, etc.)
        Object.keys(meals)
          .filter((key) => key.toLowerCase().startsWith("snack"))
          .forEach((key) => orderedMeals.push({ type: key, ...meals[key] }));

        if (meals.lunch) orderedMeals.push({ type: "lunch", ...meals.lunch });
        if (meals.dinner) orderedMeals.push({ type: "dinner", ...meals.dinner });

        return (
          <div
            key={idx}
            className="bg-white rounded-xl shadow-md border border-gray-100 p-6"
          >
            <h2 className="text-xl font-bold text-green-700 mb-4">
              🌞 Day {day.day || idx + 1}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {orderedMeals.map((meal, i) => (
                <div
                  key={i}
                  className="p-4 bg-gradient-to-br from-green-50 to-white border border-green-100 rounded-lg shadow-sm hover:shadow-md transition"
                >
                  <h3 className="text-lg font-semibold text-gray-800 capitalize mb-2">
                    {meal.type.toLowerCase().includes("breakfast")
                      ? "🥣 Breakfast"
                      : meal.type.toLowerCase().includes("lunch")
                      ? "🍛 Lunch"
                      : meal.type.toLowerCase().includes("dinner")
                      ? "🍽 Dinner"
                      : "🍪 Snack"}
                  </h3>
                  <p className="text-gray-700 font-medium">🍴 {meal.item}</p>
                  {meal.calories && (
                    <p className="text-sm text-gray-500">🔥 {meal.calories} kcal</p>
                  )}
                  {meal.ingredients && (
                    <ul className="list-disc list-inside text-gray-600 mt-2 text-sm">
                      {meal.ingredients.map((ing, j) => (
                        <li key={j}>{ing}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MealPlan;
