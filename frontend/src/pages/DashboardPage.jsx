import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ symptomChecks: 0, dietPlans: 0 });
  const [nextAppointment, setNextAppointment] = useState(null);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const fetchProfile = useCallback(async () => {
    try {
      const res = await axios.get(
        `http://localhost:5003/api/profile/get`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setFormData(res.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch profile:", error);
      setLoading(false);
    }
  }, [token]);

  const fetchStats = useCallback(async (userObj) => {
    try {
      const apptRes = await axios.get(`http://localhost:5003/api/appointments/list?patient_email=${userObj.email}`, { headers: { Authorization: `Bearer ${token}` } });
      const appts = apptRes.data.appointments || [];

      const recRes = await axios.get(`http://localhost:5003/api/records/list?patient_email=${userObj.email}`, { headers: { Authorization: `Bearer ${token}` } });
      const recs = recRes.data.records || [];

      let feedbackSummary = { count: 0, avg_rating: null };
      try {
        const docId = userObj?.doctor_id || userObj?._id;
        if (docId) {
          const fbRes = await axios.get(`http://localhost:5003/api/feedback/summary/${docId}`);
          feedbackSummary = fbRes.data.summary || feedbackSummary;
        }
      } catch (err) { console.warn('Failed to fetch feedback summary', err); }

      setStats((prev) => ({
        symptomChecks: prev?.symptomChecks || 0,
        dietPlans: prev?.dietPlans || 0,
        appointments: appts.length,
        records: recs.length,
        feedback: feedbackSummary,
      }));

      setNextAppointment(appts.find(a => a.status === 'scheduled') || null);
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error);
    }
  }, [token]);

  useEffect(() => {
    const run = async () => {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      if (!storedUser) {
        navigate("/login");
        return;
      }
      setUser(storedUser);
      await fetchProfile();
      await fetchStats(storedUser);
    };
    run();
  }, [navigate, fetchProfile, fetchStats]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await axios.post(
        `http://localhost:5003/api/profile/update`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("✅ Profile updated successfully!");
      const updatedUser = { ...user, ...formData };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
    } catch (error) {
      console.error("Profile update failed:", error);
      alert("❌ Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    sessionStorage.clear();
    navigate("/login");
    window.location.reload();
  };

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-r from-teal-400 to-blue-500">
        <p className="text-lg font-bold text-white animate-pulse">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen pt-20 bg-gray-100">
      {/* Sidebar */}
      <aside className="fixed left-0 top-20 h-[calc(100vh-80px)] w-64 bg-gradient-to-b from-teal-600 to-blue-700 text-white flex flex-col p-6 shadow-2xl">
        <h2 className="text-3xl font-extrabold mb-10 tracking-widest drop-shadow-lg">HealthAI Hub</h2>
        <nav className="flex flex-col gap-4">
          {["dashboard", "profile"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-left px-5 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-md ${
                activeTab === tab ? "bg-white text-blue-700 shadow-lg" : "hover:bg-white/20"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
        <div className="mt-auto pt-6 border-t border-white/30">
          <button
            onClick={handleLogout}
            className="w-full text-left px-5 py-3 rounded-xl font-semibold bg-white/20 hover:bg-red-500 hover:text-white shadow-md transition-all duration-300"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-10">
        {/* Dashboard */}
        {activeTab === "dashboard" && (
          <div>
            <h1 className="text-4xl font-extrabold text-gray-800 mb-8 tracking-tight">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { title: "Appointments", value: stats.appointments ?? 0, color: "indigo", link: "/appointments" },
                { title: "Health Records", value: stats.records ?? 0, color: "green", link: "/records" },
                { title: "Feedback & Ratings", value: stats.feedback?.avg_rating ? stats.feedback.avg_rating.toFixed(2) : 'N/A', color: "yellow", link: "/feedback" },
              ].map((card) => (
                <div key={card.title} className={`p-6 rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 border-l-8`} style={{borderColor: card.color === 'indigo' ? '#6366F1' : card.color === 'green' ? '#10B981' : '#F59E0B', background: 'linear-gradient(90deg,#fff,#fff)'}}> 
                  <h3 className="text-xl font-semibold">{card.title}</h3>
                  <p className={`text-3xl font-bold text-${card.color}-600 mt-3`}>{card.value}</p>
                  <button
                    onClick={() => navigate(card.link)}
                    className={`mt-5 px-4 py-2 rounded-lg bg-${card.color}-600 text-black font-medium shadow-md hover:bg-${card.color}-700 transition-all duration-300`}
                  >
                    Manage {card.title}
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-12">
              <div className="bg-white p-6 rounded-2xl shadow-lg border-l-8 border-blue-500 transition-all hover:shadow-2xl">
                <h3 className="text-xl font-semibold">Next Appointment</h3>
                {nextAppointment ? (
                  <div className="mt-2 text-gray-700 font-medium">{nextAppointment.datetime || nextAppointment.day || 'Scheduled'} — <span className="capitalize">{nextAppointment.status}</span></div>
                ) : (
                  <div className="mt-2 text-gray-400">No upcoming appointments</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Profile */}
        {activeTab === "profile" && (
          <div>
            <h1 className="text-4xl font-extrabold text-gray-800 mb-8 tracking-tight">Profile</h1>
            <div className="bg-white p-10 rounded-2xl shadow-lg w-full transition-all hover:shadow-2xl border-t-4 border-teal-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { label: "Name", name: "name", type: "text" },
                  { label: "Email", name: "email", type: "email", disabled: true },
                  { label: "Age", name: "age", type: "number" },
                  { label: "Gender", name: "gender", type: "text" },
                  { label: "Height", name: "height", type: "number" },
                  { label: "Weight", name: "weight", type: "number" },
                  { label: "Phone", name: "phone", type: "text" },
                  { label: "Address", name: "address", type: "text" },
                  { label: "Blood Group", name: "blood_group", type: "text" },
                ].map((field) => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium text-gray-600 mb-1">{field.label}</label>
                    <input
                      type={field.type}
                      name={field.name}
                      value={formData[field.name] || ""}
                      disabled={field.disabled || false}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-teal-400 focus:outline-none transition-all duration-300 shadow-sm hover:shadow-md"
                    />
                  </div>
                ))}

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-600 mb-1">Medical History (comma separated)</label>
                  <input
                    type="text"
                    name="medical_history"
                    value={(formData.medical_history || []).join(", ")}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        medical_history: e.target.value.split(",").map((v) => v.trim()),
                      })
                    }
                    className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-teal-400 focus:outline-none transition-all duration-300 shadow-sm hover:shadow-md"
                  />
                </div>
              </div>

              <button
                onClick={handleSave}
                disabled={saving}
                className={`mt-8 w-full py-4 rounded-xl text-white font-semibold transition-all duration-300 shadow-lg ${saving ? "bg-gray-400 cursor-not-allowed" : "bg-teal-600 hover:bg-teal-700 hover:scale-105"}`}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
