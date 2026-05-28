// src/pages/CloneSimulator.jsx
import React, { useState } from "react";
import axios from "axios";
import CloneForm from "../components/CloneForm";
import SimulationResults from "../components/SimulationResults";
import { Loader2 } from "lucide-react";

export default function CloneSimulator() {
  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSimulate = async (formData) => {
    setLoading(true);
    setError("");
    setSimulation(null);

    try {
      const token = localStorage.getItem("token"); // assume user logged in

      const response = await axios.post(
        "http://127.0.0.1:5003/api/clone/simulate-clone",
        formData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("✅ Backend Response:", response.data, response.status);
      // If server responded with 202 Accepted, show partial result and a notice
      if (response.status === 202) {
        setSimulation({ ...response.data, __partial: true, __status: 202 });
      } else {
        setSimulation(response.data);
        // Save to history (best-effort)
        try {
          const apiToken = localStorage.getItem("token");
          // use fetch to avoid importing api here (keep consistent with file's axios usage)
          fetch("http://localhost:5003/api/history/add", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiToken}` },
            body: JSON.stringify({
              type: "clone",
              prediction: response.data?.summary || "Clone simulation",
              explanation: response.data?.notes || "",
              metadata: { input: formData, output: response.data },
            }),
          }).catch((e) => console.warn("Failed to save clone history:", e));
        } catch (e) {
          console.warn("Failed to save clone history:", e);
        }
      }
    } catch (err) {
      console.error("❌ API Error:", err.response?.data || err.message);
      setError(err.response?.data?.error || "Simulation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full px-8 py-6 pt-24 min-h-screen bg-gradient-to-b from-white via-sky-50 to-sky-100">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-teal-500 drop-shadow-sm">
          🧬 Digital Health Clone Simulator
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Experiment with lifestyle changes and visualize health predictions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 h-full">
        <div className="bg-gradient-to-br from-white to-indigo-50 shadow-lg rounded-2xl p-6 border-l-4 border-indigo-200 max-h-[90vh] overflow-y-auto">
          <CloneForm onSimulate={handleSimulate} loading={loading} error={error} />
        </div>

        <div className="bg-gradient-to-b from-sky-50 to-white shadow-inner rounded-2xl p-8 overflow-y-auto h-[92vh] flex flex-col border-l-4 border-sky-200">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-600">
              <Loader2 className="animate-spin w-8 h-8 mb-2" />
              <p>Running simulation...</p>
            </div>
            ) : simulation ? (
              <>
                {simulation.__partial && (
                  <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded mb-4">
                    <strong>Partial result:</strong> The simulation returned partial data (LLM step slow/failed). You can retry or check session history below.
                  </div>
                )}
                <div className="flex-1 overflow-y-auto">
                  <SimulationResults simulation={simulation} />
                </div>
              </>
          ) : (
            <div className="text-center text-gray-500 mt-16">
              <p>No simulation yet. Fill out the form and click “Simulate”.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
