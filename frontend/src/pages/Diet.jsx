import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../utils/api";

function DietPlan() {
  const { user, updateProfile } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "male",
    height_cm: "",
    weight_kg: "",
    activity_level: "moderate",
    goal: "weight_loss",
    diet_type: "vegetarian",
    restrictions: "",
    preferences: "",
    days: 3,
  });

  const [planData, setPlanData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [activeDay, setActiveDay] = useState(0);

  // Autofill fields from user profile if available (do not override non-empty fields)
  useEffect(() => {
    let saved = user;
    if (!saved) {
      const local = localStorage.getItem("user");
      if (local) saved = JSON.parse(local);
    }
    if (!saved) return;

    setFormData((p) => ({
      ...p,
      name: p.name || saved.name || p.name,
      age: p.age || saved.age || p.age,
      gender: p.gender || saved.gender || p.gender,
      height_cm: p.height_cm || saved.height_cm || saved.height || p.height_cm,
      weight_kg: p.weight_kg || saved.weight_kg || saved.weight || p.weight_kg,
      restrictions: p.restrictions || (saved.allergies ? (Array.isArray(saved.allergies) ? saved.allergies.join(", ") : saved.allergies) : p.restrictions),
    }));
  }, [user]);

  const copyJSON = () => {
    if (!planData) return;
    navigator.clipboard.writeText(JSON.stringify(planData, null, 2));
    alert("Plan JSON copied to clipboard");
  };

  const downloadJSON = () => {
    if (!planData) return;
    const blob = new Blob([JSON.stringify(planData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'diet_plan.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setApiError(null);
    setPlanData(null);

    try {
      const response = await fetch("http://127.0.0.1:5003/api/diet/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          restrictions: formData.restrictions
            ? formData.restrictions.split(",").map((r) => r.trim())
            : [],
          preferences: formData.preferences
            ? formData.preferences.split(",").map((p) => p.trim())
            : [],
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to fetch meal plan");
      }

      const data = await response.json();
      setPlanData(data);
      setActiveDay(0);
      // Persist key profile fields so other services auto-fill
      try{
        if (updateProfile) {
          updateProfile({ age: formData.age, weight_kg: formData.weight_kg, height_cm: formData.height_cm, goal: formData.goal, activity_level: formData.activity_level });
        }
  }catch{ /* ignore */ }

      // Notify Fitness Coach to sync and auto-generate a recommended plan (best-effort, non-blocking)
      try {
        const weekly = data?.weekly_summary || {};
        const proteinStr = weekly?.macro_balance?.protein || '0g';
        const carbsStr = weekly?.macro_balance?.carbs || '0g';
        const proteinVal = parseInt((proteinStr + '').replace(/[^0-9]/g, '')) || 0;
        const carbsVal = parseInt((carbsStr + '').replace(/[^0-9]/g, '')) || 0;
        const diet_insights = { protein_low: proteinVal < 70, carbs_high: carbsVal > 800 };

        api.post('/fitness/sync_from_dietitian', { profile: { age: formData.age, weight: formData.weight_kg, height: formData.height_cm, goal: formData.goal, activity_level: formData.activity_level }, diet_insights }).catch(e => console.warn('Fitness sync failed:', e));
      } catch { console.warn('Fitness sync failed'); }
      // Save to history (best-effort)
      try {
        const token = localStorage.getItem("token");
        fetch("http://localhost:5003/api/history/add", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            type: "diet",
            prediction: data?.daily_tip || "Diet Plan Generated",
            explanation: data?.summary || "",
            metadata: { input: { ...formData }, output: data },
          }),
        }).catch((e) => console.warn("Failed to save diet history:", e));
      } catch (e) {
        console.warn("Failed to save diet history:", e);
      }
    } catch (err) {
      console.error(err);
      setApiError(err.message || 'Failed to generate plan');
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-b from-green-50 to-green-100">
            <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-teal-500 drop-shadow-sm">
         🍎 AI Dietitian
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Personalized meal plans, nutrition tips, and calorie tracking powered by AI to help you achieve your health goals.
        </p>
      </div>
  <div className="w-full px-6 py-6 space-y-10">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-xl grid grid-cols-1 md:grid-cols-2 gap-6 border-t-4 border-green-400"
      >
        <h2 className="text-3xl font-bold md:col-span-2 text-green-700 mb-4">
          Enter Your Details
        </h2>

        {/* Inputs */}
        {[
          { name: "name", type: "text", placeholder: "Name" },
          { name: "age", type: "number", placeholder: "Age" },
          { name: "height_cm", type: "number", placeholder: "Height (cm)" },
          { name: "weight_kg", type: "number", placeholder: "Weight (kg)" },
          { name: "days", type: "number", placeholder: "Days" },
        ].map((input) => (
          <input
            key={input.name}
            type={input.type}
            name={input.name}
            placeholder={input.placeholder}
            value={formData[input.name]}
            onChange={handleChange}
            className="border p-3 rounded-xl focus:ring-2 focus:ring-green-400 focus:outline-none shadow-sm"
          />
        ))}

        <select
          name="gender"
          value={formData.gender}
          onChange={handleChange}
          className="border p-3 rounded-xl focus:ring-2 focus:ring-green-400 focus:outline-none shadow-sm"
        >
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <select
          name="activity_level"
          value={formData.activity_level}
          onChange={handleChange}
          className="border p-3 rounded-xl focus:ring-2 focus:ring-green-400 focus:outline-none shadow-sm"
        >
          <option value="sedentary">Sedentary</option>
          <option value="light">Light</option>
          <option value="moderate">Moderate</option>
          <option value="active">Active</option>
        </select>
        <select
          name="goal"
          value={formData.goal}
          onChange={handleChange}
          className="border p-3 rounded-xl focus:ring-2 focus:ring-green-400 focus:outline-none shadow-sm"
        >
          <option value="weight_loss">Weight Loss</option>
          <option value="muscle_gain">Muscle Gain</option>
          <option value="maintenance">Maintenance</option>
        </select>
        <select
          name="diet_type"
          value={formData.diet_type}
          onChange={handleChange}
          className="border p-3 rounded-xl focus:ring-2 focus:ring-green-400 focus:outline-none shadow-sm"
        >
          <option value="vegetarian">Vegetarian</option>
          <option value="vegan">Vegan</option>
          <option value="non-vegetarian">Non-Vegetarian</option>
        </select>

        <input
          type="text"
          name="restrictions"
          placeholder="Restrictions (comma separated)"
          value={formData.restrictions}
          onChange={handleChange}
          className="border p-3 rounded-xl md:col-span-2 focus:ring-2 focus:ring-green-400 focus:outline-none shadow-sm"
        />
        <input
          type="text"
          name="preferences"
          placeholder="Preferences (comma separated)"
          value={formData.preferences}
          onChange={handleChange}
          className="border p-3 rounded-xl md:col-span-2 focus:ring-2 focus:ring-green-400 focus:outline-none shadow-sm"
        />

        <button
          type="submit"
          className="bg-gradient-to-r from-green-500 to-green-700 text-white p-3 rounded-xl hover:scale-105 transform transition md:col-span-2 font-semibold shadow-lg"
        >
          Generate Plan
        </button>
      </form>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center items-center mt-6">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-green-500 border-solid"></div>
        </div>
      )}

      {/* Daily Tip */}
      {!loading && planData?.daily_tip && (
        <div className="bg-yellow-200 p-4 rounded-xl shadow-lg text-gray-800 font-semibold border-l-4 border-yellow-400 flex items-center justify-between">
          <div>💡 Daily Tip: {planData.daily_tip}</div>
          <div className="space-x-2">
            <button onClick={copyJSON} className="px-3 py-1 bg-blue-600 text-white rounded">Copy JSON</button>
            <button onClick={downloadJSON} className="px-3 py-1 bg-green-600 text-white rounded">Download JSON</button>
          </div>
        </div>
      )}

      {/* Meal Plan Tabs */}
      {!loading && planData?.plan?.length > 0 && (
        <div className="space-y-6">
          {/* Tabs */}
          <div className="flex space-x-2 overflow-x-auto">
            {planData.plan.map((day, idx) => (
              <button
                key={idx}
                className={`px-4 py-2 rounded-xl font-semibold ${
                  activeDay === idx
                    ? "bg-green-500 text-white shadow-lg"
                    : "bg-white text-green-700 border border-green-400"
                }`}
                onClick={() => setActiveDay(idx)}
              >
                Day {day.day}
              </button>
            ))}
          </div>

          {/* Meals for active day */}
          <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-6 shadow-xl border-t-4 border-green-400">
            <h3 className="text-2xl font-bold mb-4 text-green-700">Day {planData.plan[activeDay].day} Meals</h3>
            <div className="mb-4 flex items-center gap-4">
              <div className="text-sm text-gray-600">Total Calories (day): <span className="font-semibold">{computeDayCalories(planData.plan[activeDay])}</span></div>
              <div className="text-sm text-gray-600">Protein (day): <span className="font-semibold">{computeDayMacro(planData.plan[activeDay],'protein')}g</span></div>
              <div className="text-sm text-gray-600">Carbs (day): <span className="font-semibold">{computeDayMacro(planData.plan[activeDay],'carbs')}g</span></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(planData.plan[activeDay].meals).map(([mealName, meal], i) => (
                <details key={i} className="bg-white p-5 rounded-2xl shadow hover:shadow-2xl transition duration-300 border-l-4 border-blue-400">
                  <summary className="font-bold capitalize mb-3 text-blue-600 text-lg cursor-pointer">{mealName}</summary>
                  {meal && meal.item ? (
                    <div className="mt-2 space-y-2">
                      <p><span className="font-medium">Item:</span> {meal.item}</p>
                      <p><span className="font-medium">Calories:</span> {meal.calories ?? 'N/A'}</p>
                      <p><span className="font-medium">Servings:</span> {meal.servings ?? 1} — <span className="font-medium">Time:</span> {meal.prep_time ?? ''} / {meal.cook_time ?? ''} ({meal.total_time ?? ''})</p>
                      <p><span className="font-medium">Recommended:</span> {meal.recommended_time ?? ''} — <span className="font-medium">Skill:</span> {meal.skill_level ?? ''}</p>
                      <p><span className="font-medium">Ingredients:</span> {(meal.ingredients || []).join(', ')}</p>
                      <div>
                        <div className="font-medium">Nutrients</div>
                        <div className="text-sm text-gray-700">Protein: {parseMacroValue(meal.nutrients?.protein)}g — Carbs: {parseMacroValue(meal.nutrients?.carbs)}g — Fats: {parseMacroValue(meal.nutrients?.fats)}g — Fiber: {parseMacroValue(meal.nutrients?.fiber)}g</div>
                      </div>
                      {meal.instructions?.length > 0 && (
                        <p><span className="font-medium">Instructions:</span> {meal.instructions.join(' • ')}</p>
                      )}
                      {meal.hydration_tip && <p className="text-sm text-indigo-600">💧 {meal.hydration_tip}</p>}
                      {meal.tags?.length > 0 && <p className="text-sm text-gray-500">Tags: {meal.tags.join(', ')}</p>}
                      {meal.alternatives?.length > 0 && <p className="text-sm text-gray-500">Alternatives: {meal.alternatives.join(', ')}</p>}
                    </div>
                  ) : (
                    <p className="text-gray-400 font-medium mt-2">No meal data available</p>
                  )}
                </details>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Shopping List */}
      <div className="mt-6">
        <h3 className="text-xl font-bold mb-4 text-green-700">🛒 Your Shopping List</h3>

        {loading && (
          <div className="bg-white p-4 rounded-2xl shadow-lg border-t-4 border-green-400">Loading...</div>
        )}

        {!loading && apiError && (
          <div className="bg-red-100 text-red-700 p-4 rounded-2xl">Error: {apiError}</div>
        )}

        {!loading && !apiError && planData?.shopping_list && planData.shopping_list.length > 0 && (
          <div className="bg-white p-6 rounded-2xl shadow-lg border-t-4 border-green-400">
            <ul className="space-y-4">
              {planData.shopping_list.map((item, idx) => {
                const q = encodeURIComponent(item);
                const links = [
                  { name: 'Swiggy', url: `https://www.swiggy.com/search?query=${q}` },
                  { name: 'Zepto', url: `https://www.zepto.com/search?q=${q}` },
                  { name: 'BigBasket', url: `https://www.bigbasket.com/search/?q=${q}` },
                  { name: 'Amazon', url: `https://www.amazon.in/s?k=${q}` },
                ];

                return (
                  <li key={idx} className="flex flex-col md:flex-row md:items-center md:justify-between bg-gray-50 p-3 rounded-lg">
                    <div className="font-medium text-gray-800">
                      <a href={`/shopping?item=${q}`} className="underline hover:text-green-700">
                        {toTitleCase(item)}
                      </a>
                    </div>
                    <div className="mt-2 md:mt-0 flex gap-2">
                      {links.map((l) => (
                        <a
                          key={l.name}
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 bg-green-100 text-green-800 rounded hover:bg-green-200 text-sm"
                        >
                          {l.name}
                        </a>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {!loading && !apiError && (!planData?.shopping_list || planData.shopping_list.length === 0) && (
          <div className="bg-white p-4 rounded-2xl shadow-sm border-t-4 border-green-200">No shopping items found.</div>
        )}
      </div>

      {/* Weekly Summary */}
      {!loading && planData?.weekly_summary && (
        <div className="bg-white p-6 rounded-2xl shadow-lg border-t-4 border-green-400 mt-6">
          <h3 className="text-xl font-bold mb-4 text-green-700">📊 Weekly Summary</h3>
          <p>Total Calories: <span className="font-semibold">{planData.weekly_summary.total_calories}</span></p>
          <p>Average Calories: <span className="font-semibold">{planData.weekly_summary.average_calories}</span></p>
          <div className="mt-2">
            <div className="font-medium">Macro Balance (server)</div>
            <div className="text-sm text-gray-700">Protein: {planData.weekly_summary.macro_balance.protein} — Carbs: {planData.weekly_summary.macro_balance.carbs} — Fats: {planData.weekly_summary.macro_balance.fats} — Fiber: {planData.weekly_summary.macro_balance.fiber}</div>
          </div>
          <div className="mt-3">
            <div className="font-medium">Macro Balance (computed)</div>
            <div className="text-sm text-gray-700">Protein: {computeWeekMacro(planData,'protein')}g — Carbs: {computeWeekMacro(planData,'carbs')}g — Fats: {computeWeekMacro(planData,'fats')}g — Fiber: {computeWeekMacro(planData,'fiber')}g</div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

// Helpers
function parseMacroValue(v) {
  if (!v && v !== 0) return 0;
  try {
    if (typeof v === 'string') {
      return parseInt(v.replace(/[^0-9.-]/g, ''), 10) || 0;
    }
    if (typeof v === 'number') return Math.round(v);
    return 0;
  } catch {
    return 0;
  }
}

function computeDayCalories(day) {
  if (!day || !day.meals) return 0;
  let total = 0;
  Object.values(day.meals).forEach((m) => {
    const c = Number(m?.calories);
    if (!Number.isNaN(c)) total += c || 0;
  });
  return total;
}

function computeDayMacro(day, key) {
  if (!day || !day.meals) return 0;
  let total = 0;
  Object.values(day.meals).forEach((m) => {
    total += parseMacroValue(m?.nutrients?.[key]);
  });
  return total;
}

function computeWeekMacro(planData, key) {
  if (!planData || !planData.plan) return 0;
  let total = 0;
  planData.plan.forEach((d) => {
    total += computeDayMacro(d, key);
  });
  return total;
}

function toTitleCase(s) {
  if (!s) return s;
  return s.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

export default DietPlan;
