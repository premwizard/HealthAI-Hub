import { useEffect, useState } from "react";
import { Clock, Activity } from "lucide-react"; // ✅ optional icons
import api from "../utils/api";

function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/history/list");
        setHistory(res.data.data || []);
      } catch (err) {
        console.error("Error fetching history:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="pt-20 p-6 min-h-screen bg-gray-50">
      <div className="w-full">
        {/* Page Title */}
        <div className="flex items-center gap-3 mb-8">
          <Activity className="w-9 h-9 text-blue-600" />
          <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">
            History
          </h2>
        </div>

        {/* History Section */}
        {loading ? (
          <div className="bg-white p-10 rounded-2xl shadow-md text-center">Loading…</div>
        ) : history.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl shadow-md text-center">
            <Clock className="w-12 h-12 mx-auto text-gray-400 mb-3" />
            <p className="text-gray-500 text-lg">No history available yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-200">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gradient-to-r from-blue-600 to-teal-500 text-white">
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wide">
                    #
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wide">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wide">
                    Prediction
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wide">
                    Explanation
                  </th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry, idx) => (
                  <>
                    <tr key={entry.id || idx} className="hover:bg-blue-50 transition duration-200 cursor-pointer" onClick={() => setExpanded(expanded === (entry.id || idx) ? null : (entry.id || idx))}>
                      <td className="px-6 py-4 border-b text-gray-700 font-medium">{idx + 1}</td>
                      <td className="px-6 py-4 border-b text-gray-600">{new Date(entry.timestamp).toLocaleString()}</td>
                      <td className={`px-6 py-4 border-b font-semibold ${entry.prediction.toLowerCase().includes("risk") ? "text-red-600" : "text-green-600"}`}>{entry.prediction}</td>
                      <td className="px-6 py-4 border-b text-gray-600">{entry.explanation}</td>
                    </tr>
                    {expanded === (entry.id || idx) && (
                      <tr className="bg-gray-50">
                        <td colSpan={4} className="px-6 py-4 border-b text-sm text-gray-700">
                          <div className="space-y-2">
                            <div className="font-semibold">Metadata / Details:</div>
                            <pre className="whitespace-pre-wrap bg-white p-3 rounded text-xs border overflow-auto">{JSON.stringify(entry.metadata || {}, null, 2)}</pre>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default History;
