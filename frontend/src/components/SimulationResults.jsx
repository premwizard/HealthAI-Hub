import React, { useState } from "react";

export default function SimulationResults({ simulation }) {
  const [showInitialRaw, setShowInitialRaw] = useState(false);
  const [showFullRaw, setShowFullRaw] = useState(false);
  const [expandedDays, setExpandedDays] = useState({});

  if (!simulation) return null;

  const cumulative = simulation.scenarios?.cumulative || {};
  const individual = simulation.scenarios?.individual_scenarios || [];
  const refined = simulation.refined || {};

  // Utility functions
  const getRiskColor = (risk) => {
    switch (risk?.toLowerCase()) {
      case "low":
        return "text-green-600";
      case "medium":
        return "text-yellow-600";
      case "high":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const getRiskEmoji = (risk) => {
    switch (risk?.toLowerCase()) {
      case "low":
        return "🟢";
      case "medium":
        return "🟡";
      case "high":
        return "🔴";
      default:
        return "⚪";
    }
  };

  return (
    <div className="bg-gray-50 p-10 rounded-xl shadow-lg mt-6 space-y-8 min-h-[70vh]">
      {/* normalize simulation for consistent JSON output */}
      {/**
       * Ensure the JSON returned to the user always contains these top-level keys in order:
       * entry_id, session_id, history_for_session, initial_simulation, refined, scenarios
       */}
      {/** compute normalized object once */}
      {(() => {
        const normalizeSimulation = (sim) => {
          return {
            entry_id: sim.entry_id || null,
            session_id: sim.session_id || null,
            history_for_session: sim.history_for_session || [],
            initial_simulation: sim.initial_simulation || {},
            refined: sim.refined || {},
            scenarios: sim.scenarios || { cumulative: {}, individual_scenarios: [] },
          };
        };
        // attach normalized object to simulation for later use in buttons
        simulation.__normalized = normalizeSimulation(simulation);
        return null;
      })()}
      {/* Session metadata */}
      <div className="flex items-center justify-between">
        <div>
          {simulation.session_id && (
            <p className="text-sm text-gray-600">Session: <strong>{simulation.session_id}</strong></p>
          )}
          {simulation.entry_id && (
            <p className="text-sm text-gray-600">Entry: <strong>{simulation.entry_id}</strong></p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigator.clipboard.writeText(JSON.stringify(simulation.__normalized, null, 2))}
            className="px-3 py-2 text-sm bg-blue-600 text-white rounded"
          >
            Copy JSON
          </button>
          <button
            onClick={() => {
              const blob = new Blob([JSON.stringify(simulation.__normalized, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'clone_simulation.json';
              document.body.appendChild(a);
              a.click();
              a.remove();
              URL.revokeObjectURL(url);
            }}
            className="px-3 py-2 text-sm bg-green-600 text-white rounded"
          >
            Download JSON
          </button>
          <button
            onClick={() => setShowFullRaw((s) => !s)}
            className="px-3 py-2 text-sm bg-gray-100 rounded border"
          >
            {showFullRaw ? 'Hide full JSON' : 'Show full JSON'}
          </button>
        </div>
      </div>
      <h2 className="text-4xl font-extrabold text-center text-blue-700 mb-6">
        🧠 Simulation Results
      </h2>

      {/* 🌈 Cumulative Forecast */}
      <div className="bg-white p-8 rounded-lg shadow space-y-6 border-l-4 border-blue-600">
        <h3 className="text-2xl font-semibold text-blue-600">
          🌈 Cumulative Forecast
        </h3>

        <p className="text-gray-700 text-lg">
          <strong>Planned Change:</strong>{" "}
          {cumulative.change || "N/A"}
        </p>

        <p className="text-gray-700">
          <strong>Summary:</strong>{" "}
          {cumulative.result?.summary ||
            "No summary available — simulation produced no forecast data."}
        </p>

        <p className="text-gray-700">
          <strong>Risk Level:</strong>{" "}
          <span className={`font-semibold ${getRiskColor(cumulative.refined?.risk?.risk_level)}`}>
            {getRiskEmoji(cumulative.refined?.risk?.risk_level)}{" "}
            {cumulative.refined?.risk?.risk_level || "N/A"}
          </span>{" "}
          (Confidence: {cumulative.refined?.risk?.risk_confidence ?? "N/A"}%)
        </p>
      </div>

      {/* Initial Simulation (formatted summary, raw JSON hidden by default) */}
  <div className="bg-white p-6 rounded-lg shadow border-l-4 border-indigo-400">
        <div className="flex items-start justify-between">
          <h4 className="font-semibold text-lg text-indigo-600">🧾 Initial Simulation</h4>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowInitialRaw((s) => !s)}
              className="text-sm px-2 py-1 bg-gray-100 rounded border"
            >
              {showInitialRaw ? 'Hide JSON' : 'Show raw JSON'}
            </button>
          </div>
        </div>

        {/* Formatted summary */}
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-gray-50 rounded">
            <p className="text-sm text-gray-600">Summary</p>
            <p className="font-medium text-gray-800 mt-1 text-lg">{simulation.initial_simulation?.summary || simulation.summary || 'No summary available.'}</p>
          </div>

          <div className="p-4 bg-gray-50 rounded">
            <p className="text-sm text-gray-600">Advice</p>
            <p className="font-medium text-gray-800 mt-1">{simulation.initial_simulation?.advice || simulation.advice || simulation.initial_simulation?.advice || 'No advice available.'}</p>
          </div>
          
          <div className="p-4 bg-gray-50 rounded">
            <p className="text-sm text-gray-600">Risk</p>
            <p className="font-medium text-gray-800 mt-1">{(simulation.initial_simulation?.risk?.risk_level) || (simulation.refined?.risk?.risk_level) || (simulation.risk?.risk_level) || 'N/A'}</p>
            <p className="text-sm text-gray-500">Score: {(simulation.initial_simulation?.risk?.risk_score) || (simulation.refined?.risk?.risk_score) || (simulation.risk?.risk_score) || 'N/A'}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {((simulation.initial_simulation?.risk?.risk_reasons) || (simulation.refined?.risk?.risk_reasons) || (simulation.risk?.risk_reasons) || []).map((r, i) => (
                <span key={i} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">{r}</span>
              ))}
            </div>
          </div>
        </div>

        {simulation.initial_simulation?._fallback && (
          <p className="text-sm text-yellow-700 mt-3">Note: Initial simulation was synthesized due to missing LLM output.</p>
        )}

        {showInitialRaw && (
          <pre className="bg-gray-100 p-3 rounded mt-3 text-sm overflow-x-auto">
            {JSON.stringify(simulation.initial_simulation || {}, null, 2)}
          </pre>
        )}
        {simulation.initial_simulation?._raw_output && (
          <details className="mt-2">
            <summary className="cursor-pointer text-sm text-blue-500">View LLM raw output</summary>
            <pre className="bg-gray-900 text-gray-100 p-2 rounded mt-2 text-xs overflow-x-auto">{simulation.initial_simulation._raw_output}</pre>
          </details>
        )}
      </div>

      {/* Day-by-day Forecast */}
      <div className="bg-white p-6 rounded-lg shadow border-l-4 border-indigo-500">
        <h3 className="text-2xl font-semibold text-indigo-600">📅 Day-by-day Forecast</h3>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {(() => {
            const source = simulation.initial_simulation?.forecast_by_day || simulation.scenarios?.cumulative?.result?.forecast_by_day || simulation.__normalized?.initial_simulation?.forecast_by_day;
            // fallback to forecast array
            const fallbackArray = simulation.initial_simulation?.forecast || simulation.scenarios?.cumulative?.result?.forecast || [];
            if (source && Object.keys(source).length > 0) {
              return Object.keys(source).map((k) => {
                  const day = source[k];
                  const isOpen = !!expandedDays[k];
                  return (
                    <div key={k} className="bg-gray-50 p-6 rounded-md border">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold">{k}</h4>
                        <button
                          className="text-xs px-2 py-1 bg-gray-100 rounded border"
                          onClick={() => setExpandedDays((e) => ({ ...e, [k]: !e[k] }))}
                        >
                          {isOpen ? 'Hide details' : 'Show details'}
                        </button>
                      </div>
                      <p className="text-base">Risk: <strong>{day.risk_level || day.risk || 'N/A'}</strong></p>
                      <p className="text-sm">Vitals: {day.vitals ? Object.entries(day.vitals).map(([kk,v]) => `${kk}: ${v}`).join(', ') : 'N/A'}</p>
                      {isOpen && (
                        <pre className="bg-white p-2 mt-2 rounded text-xs overflow-x-auto">{JSON.stringify(day, null, 2)}</pre>
                      )}
                    </div>
                  );
                });
            }
            if (fallbackArray && fallbackArray.length > 0) {
              return fallbackArray.map((day) => {
                const k = `day ${day.day}`;
                const isOpen = !!expandedDays[k];
                return (
                  <div key={day.day} className="bg-gray-50 p-6 rounded-md border">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">Day {day.day}</h4>
                      <button
                        className="text-xs px-2 py-1 bg-gray-100 rounded border"
                        onClick={() => setExpandedDays((e) => ({ ...e, [k]: !e[k] }))}
                      >
                        {isOpen ? 'Hide details' : 'Show details'}
                      </button>
                    </div>
                    <p className="text-base">Risk: <strong>{day.risk_level || day.risk || 'N/A'}</strong></p>
                    <p className="text-sm">Vitals: {day.vitals ? Object.entries(day.vitals).map(([kk,v]) => `${kk}: ${v}`).join(', ') : 'N/A'}</p>
                    {isOpen && (
                      <pre className="bg-white p-2 mt-2 rounded text-xs overflow-x-auto">{JSON.stringify(day, null, 2)}</pre>
                    )}
                  </div>
                );
              });
            }
            return <p className="text-sm text-gray-500">No forecast available.</p>;
          })()}
        </div>
      </div>

      {/* 📊 Overall Risk Summary */}
      {refined?.risk && (
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
          <h3 className="text-2xl font-semibold text-green-600">
            📊 Overall Risk Summary
          </h3>
          <p className="text-gray-700">
            <strong>Risk Score:</strong>{" "}
            {refined.risk?.risk_score ?? "N/A"}
          </p>
          <p className="text-gray-700">
            <strong>Risk Level:</strong>{" "}
            <span className={`font-semibold ${getRiskColor(refined.risk?.risk_level)}`}>
              {getRiskEmoji(refined.risk?.risk_level)}{" "}
              {refined.risk?.risk_level || "N/A"}
            </span>{" "}
            (Confidence: {refined.risk?.risk_confidence ?? "N/A"}%)
          </p>
          {refined.risk?.risk_reasons?.length > 0 && (
            <ul className="list-disc list-inside text-gray-600 mt-2">
              {refined.risk.risk_reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          )}
          {(!refined.risk?.risk_reasons || refined.risk.risk_reasons.length === 0) && (
            <p className="text-sm text-gray-500 mt-2">No specific risk reasons identified. Try providing more detailed profile data (height, sleep hours, medical history) for clearer analysis.</p>
          )}
        </div>
      )}

      {/* 📋 Individual Scenarios */}
      {individual.length > 0 ? (
        <div className="space-y-4">
          <h3 className="text-2xl font-semibold text-blue-600">
            📋 Individual Scenarios
          </h3>
          {individual.map((s, i) => (
            <div
              key={i}
              className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-400"
            >
              <p className="text-gray-700 font-semibold">
                Scenario {i + 1}: {s.scenario || "Unnamed scenario"}
              </p>
              <p className="text-gray-600">
                Risk:{" "}
                <span className={getRiskColor(s.refined?.risk?.risk_level)}>
                  {getRiskEmoji(s.refined?.risk?.risk_level)}{" "}
                  {s.refined?.risk?.risk_level || "N/A"}
                </span>{" "}
                ({s.refined?.risk?.risk_confidence ?? "N/A"}%)
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-gray-400">
          <p className="text-gray-600 text-center italic">
            No individual scenarios simulated.
          </p>
        </div>
      )}

      {/* 🧾 Raw JSON */}
      {showFullRaw && (
        <div className="mt-6">
          <h4 className="text-sm text-blue-500 mb-2">Full JSON</h4>
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm mt-2">
            {JSON.stringify(simulation.__normalized || simulation, null, 2)}
          </pre>
        </div>
      )}

      {/* History for session */}
      {simulation.history_for_session && simulation.history_for_session.length > 0 && (
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-gray-300">
          <h4 className="font-semibold text-lg">🕘 History for session</h4>
          <ul className="mt-2 list-disc list-inside text-sm text-gray-700 space-y-2">
            {simulation.history_for_session.map((h, idx) => (
              <li key={idx}>
                <strong>{h.id || `entry-${idx}`}</strong> — Change: {h.change || 'N/A'} — {h.refined?.risk?.risk_level ? `${h.refined.risk.risk_level} (${h.refined.risk.risk_confidence}%)` : 'No refined risk'}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
