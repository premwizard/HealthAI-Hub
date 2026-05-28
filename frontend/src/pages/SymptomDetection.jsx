import React, { useState } from "react";
import axios from "axios";
import api from "../utils/api";
import ReactMarkdown from "react-markdown";
import { Activity, Stethoscope, AlertTriangle } from "lucide-react";
/* eslint-disable-next-line no-unused-vars */
import { motion } from "framer-motion";

const AuraHealthAnalyzer = () => {
  const [text, setText] = useState("");
  const [sleepHours, setSleepHours] = useState(7);
  const [waterIntake, setWaterIntake] = useState(1.5);
  const [exerciseMinutes, setExerciseMinutes] = useState(10);
  const [screenTime, setScreenTime] = useState(4);
  const [city, setCity] = useState("Chennai");
  const [temperature, setTemperature] = useState(32);
  const [humidity, setHumidity] = useState(70);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError("Please enter your symptoms or health info.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5003/api/aura/analyze",
        {
          text,
          daily_routine: {
            sleep_hours: sleepHours,
            water_intake_liters: waterIntake,
            exercise_minutes: exerciseMinutes,
            screen_time_hours: screenTime,
          },
          location: {
            city,
            temperature_c: temperature,
            humidity,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setResult(response.data);

      // Save to history (best-effort, don't block UI)
      try {
        await api.post("/history/add", {
          type: "aura",
          prediction: response.data.early_risk || "",
          explanation: response.data.summary || response.data.reasoning || "",
          metadata: { location: { city, temperature, humidity }, routine: { sleepHours, waterIntake, exerciseMinutes, screenTime } },
        });
      } catch (e) {
        // don't surface errors to users; log for debugging
        console.warn("Failed to save aura analysis to history:", e);
      }
    } catch (err) {
      console.error(err);
      setError("❌ Failed to analyze. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyJSON = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      alert("Result JSON copied to clipboard");
    } catch (e) {
      console.error(e);
      alert("Failed to copy JSON. Try downloading instead.");
    }
  };

  const handleDownloadJSON = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aura_analysis.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 py-20">
      <div className="w-full px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Stethoscope className="w-10 h-10 text-blue-600" />
            <h2 className="text-4xl font-extrabold text-gray-800">
              Aura Health Analyzer
            </h2>
          </div>
          <p className="text-gray-600 text-lg">
            Get proactive health insights powered by AI. <br />
            <span className="text-sm text-gray-500">
              ⚠️ Not a substitute for professional diagnosis.
            </span>
          </p>
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Input Section */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white/70 backdrop-blur-md p-6 rounded-2xl shadow-lg border border-gray-200 space-y-5"
          >
            <label className="font-semibold text-gray-800">
              📝 Symptoms / Health Info:
            </label>
            <textarea
              placeholder="e.g., feeling tired, mild headache, low appetite"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full p-4 h-32 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none shadow-sm bg-white/80"
            />

            {/* Routine Inputs */}
            <div className="grid grid-cols-2 gap-4">
              {[
                ["🛌 Sleep Hours", sleepHours, setSleepHours],
                ["💧 Water (L)", waterIntake, setWaterIntake],
                ["🏃 Exercise (min)", exerciseMinutes, setExerciseMinutes],
                ["💻 Screen Time (h)", screenTime, setScreenTime],
              ].map(([label, value, setter]) => (
                <div key={label}>
                  <label>{label}:</label>
                  <input
                    type="number"
                    value={value}
                    onChange={(e) => setter(Number(e.target.value))}
                    className="w-full p-2 border rounded-lg bg-white/80"
                  />
                </div>
              ))}
            </div>

            {/* Location Inputs */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label>📍 City:</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white/80"
                />
              </div>
              <div>
                <label>🌡 Temp (°C):</label>
                <input
                  type="number"
                  value={temperature}
                  onChange={(e) => setTemperature(Number(e.target.value))}
                  className="w-full p-2 border rounded-lg bg-white/80"
                />
              </div>
              <div>
                <label>💧 Humidity (%):</label>
                <input
                  type="number"
                  value={humidity}
                  onChange={(e) => setHumidity(Number(e.target.value))}
                  className="w-full p-2 border rounded-lg bg-white/80"
                />
              </div>
            </div>

            {/* Analyze Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleAnalyze}
              disabled={loading}
              className={`mt-4 w-full py-3 text-lg font-semibold rounded-xl shadow-md text-white transition-all ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 to-teal-500 hover:opacity-90"
              }`}
            >
              {loading ? "🔎 Analyzing..." : "🚀 Analyze Health"}
            </motion.button>

            {error && (
              <p className="text-red-600 mt-4 text-center font-medium flex items-center justify-center gap-2">
                <AlertTriangle className="w-5 h-5" /> {error}
              </p>
            )}
          </motion.div>

          {/* Result Section */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {result ? (
              <div className="space-y-6">
                {/* Risk */}
                <motion.div
                  className="bg-white/80 border border-gray-200 rounded-2xl p-6 shadow-md"
                  whileHover={{ scale: 1.01 }}
                >
                  <h4 className="text-xl font-bold text-gray-800 mb-2">
                    🩺 Early Risk Assessment
                  </h4>
                  <p className="text-gray-700 text-lg font-medium">
                    {result.early_risk}
                  </p>

                  {/* Summary */}
                  {result.summary && (
                    <p className="text-gray-600 mt-3">{result.summary}</p>
                  )}

                  {/* Copy / Download buttons */}
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={handleCopyJSON}
                      className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm"
                    >
                      Copy JSON
                    </button>
                    <button
                      onClick={handleDownloadJSON}
                      className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm"
                    >
                      Download JSON
                    </button>
                  </div>
                </motion.div>

                {/* Conditions */}
                {result.possible_conditions?.length > 0 && (
                  <motion.div
                    className="bg-white/80 border border-gray-200 rounded-2xl p-6 shadow-md"
                    whileHover={{ scale: 1.01 }}
                  >
                    <h4 className="text-xl font-bold text-gray-800 mb-2">
                      ⚕️ Possible Conditions
                    </h4>
                    <ul className="list-disc list-inside text-gray-700 space-y-1">
                      {result.possible_conditions.map((cond, i) => (
                        <li key={i}>{cond}</li>
                      ))}
                    </ul>
                  </motion.div>
                )}

                {/* Action Plan */}
                {result.action_plan && (
                  <motion.div
                    className="bg-white/80 border border-gray-200 rounded-2xl p-6 shadow-md"
                    whileHover={{ scale: 1.01 }}
                  >
                    <h4 className="text-xl font-bold text-gray-800 mb-2">
                      🧭 Recommended Action Plan
                    </h4>
                    <ul className="list-disc list-inside text-gray-700 space-y-1">
                      {Object.entries(result.action_plan).map(([key, value]) => (
                        <li key={key}>
                          <span className="font-semibold capitalize">
                            {key.replace("_", " ")}:
                          </span>{" "}
                          {value}
                        </li>
                      ))}
                    </ul>
                    <p className="text-gray-500 mt-2">
                      Next Check: {result.next_check}
                    </p>
                  </motion.div>
                )}

                {/* Tips */}
                {result.tips && result.tips.length > 0 && (
                  <motion.div
                    className="bg-white/80 border border-gray-200 rounded-2xl p-6 shadow-md"
                    whileHover={{ scale: 1.01 }}
                  >
                    <h4 className="text-xl font-bold text-gray-800 mb-2">💡 Practical Tips</h4>
                    <ul className="list-disc list-inside text-gray-700 space-y-1">
                      {result.tips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </motion.div>
                )}
                {/* Reasoning */}
                {result.reasoning && (
                  <motion.div
                    className="bg-white/80 border border-gray-200 rounded-2xl p-6 shadow-md"
                    whileHover={{ scale: 1.01 }}
                  >
                    <h4 className="text-xl font-bold text-gray-800 mb-4">
                      🤖 AI Reasoning
                    </h4>
                    <div className="prose prose-blue max-w-none text-gray-800 leading-relaxed">
                      <ReactMarkdown>{result.reasoning}</ReactMarkdown>
                    </div>
                  </motion.div>
                )}
              </div>
            ) : (
              <div className="bg-white/70 border rounded-2xl shadow-md p-6 text-center text-gray-500">
                <Activity className="w-10 h-10 mx-auto text-gray-400 mb-2" />
                <p>No analysis yet. Enter your info and click analyze.</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AuraHealthAnalyzer;
