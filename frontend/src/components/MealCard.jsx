import React from "react";

function MealCard({ mealName, meal }) {
  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
      <h3 className="text-lg font-semibold capitalize mb-2 text-green-600">
        {mealName}
      </h3>
      {meal.item ? (
        <>
          <p className="font-medium">{meal.item}</p>
          <p className="text-sm text-gray-600">Calories: {meal.calories}</p>

          <div className="mt-2">
            <p className="font-semibold">Ingredients:</p>
            <ul className="list-disc ml-6 text-sm">
              {meal.ingredients.map((ing, i) => (
                <li key={i}>{ing}</li>
              ))}
            </ul>
          </div>

          {meal.instructions.length > 0 && (
            <div className="mt-2">
              <p className="font-semibold">Instructions:</p>
              <ul className="list-decimal ml-6 text-sm">
                {meal.instructions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-2 text-sm text-gray-700">
            <p>Protein: {meal.nutrients.protein}g</p>
            <p>Carbs: {meal.nutrients.carbs}g</p>
            <p>Fats: {meal.nutrients.fats}g</p>
            <p>Fiber: {meal.nutrients.fiber}g</p>
          </div>

          {meal.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {meal.tags.map((tag, i) => (
                <span
                  key={i}
                  className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="text-gray-400 italic">No meal planned</p>
      )}
    </div>
  );
}

export default MealCard;
