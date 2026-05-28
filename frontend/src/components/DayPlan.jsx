import React from "react";
import MealCard from "./MealCard";

function DayPlan({ day }) {
  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-xl font-bold text-green-700 mb-4">Day {day.day}</h2>
      <div className="grid md:grid-cols-2 gap-4">
        {Object.entries(day.meals).map(([mealName, meal], index) => (
          <MealCard key={index} mealName={mealName} meal={meal} />
        ))}
      </div>
    </div>
  );
}

export default DayPlan;
