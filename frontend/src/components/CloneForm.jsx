// src/components/CloneForm.jsx
import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function CloneForm({ onSimulate, loading, error }) {
  const { user, updateProfile } = useContext(AuthContext);

  const [profile, setProfile] = useState({
    name: "",
    age: "",
    gender: "female",
    weight_kg: "",
    height_cm: "",
    goal_weight_kg: "",
    allergies: "",
    diet_type: "vegetarian",
    lifestyle: { exercise_freq: "low", sleep_hours_per_night: "", stress_level: "medium" },
    medical_history: { diabetes: false, hypertension: false, mental_health_issues: "" },
  });
  const [change, setChange] = useState("");
  const [forecastDays, setForecastDays] = useState(7);

  const handleInputChange = (e, path = null) => {
    const { name, value, type, checked } = e.target;
    if (!path) setProfile((p) => ({ ...p, [name]: value }));
    else
      setProfile((p) => ({
        ...p,
        [path]: { ...p[path], [name]: type === "checkbox" ? checked : value },
      }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Normalize profile for backend
    const normalizedProfile = {
      ...profile,
      age: profile.age ? Number(profile.age) : undefined,
      weight_kg: profile.weight_kg ? Number(profile.weight_kg) : undefined,
      height_cm: profile.height_cm ? Number(profile.height_cm) : undefined,
      goal_weight_kg: profile.goal_weight_kg ? Number(profile.goal_weight_kg) : undefined,
      allergies: profile.allergies ? profile.allergies.split(",").map((a) => a.trim()) : [],
      lifestyle: {
        ...profile.lifestyle,
        sleep_hours_per_night: profile.lifestyle.sleep_hours_per_night ? Number(profile.lifestyle.sleep_hours_per_night) : undefined,
      },
      medical_history: {
        ...profile.medical_history,
        mental_health_issues: profile.medical_history.mental_health_issues
          ? profile.medical_history.mental_health_issues.split(",").map((m) => m.trim())
          : [],
      },
    };

    const payload = {
      profile: normalizedProfile,
      change,
      forecast_days: Number(forecastDays),
    };

    // Persist profile updates to AuthContext/localStorage so user profile stays in sync
    try {
      if (updateProfile) {
        // create a shallow patch of the normalized profile for storage
        const profilePatch = {
          name: normalizedProfile.name,
          age: normalizedProfile.age,
          gender: normalizedProfile.gender,
          weight_kg: normalizedProfile.weight_kg,
          height_cm: normalizedProfile.height_cm,
          allergies: normalizedProfile.allergies,
          sleep_hours_per_night: normalizedProfile.lifestyle?.sleep_hours_per_night,
          mental_health_issues: normalizedProfile.medical_history?.mental_health_issues,
          diabetes: normalizedProfile.medical_history?.diabetes,
          hypertension: normalizedProfile.medical_history?.hypertension,
        };
        updateProfile(profilePatch);
      }
    } catch (e) {
      console.warn("Could not update stored profile:", e);
    }

    onSimulate(payload);
  };

  // Autofill fields from user profile if available (do not override non-empty fields)
  useEffect(() => {
    let saved = user;
    if (!saved) {
      const local = localStorage.getItem("user");
      if (local) saved = JSON.parse(local);
    }
    if (!saved) return;

    setProfile((p) => ({
      ...p,
      name: p.name || saved.name || p.name,
      age: p.age || saved.age || p.age,
      gender: p.gender || saved.gender || p.gender,
      weight_kg: p.weight_kg || saved.weight_kg || saved.weight || p.weight_kg,
      height_cm: p.height_cm || saved.height_cm || p.height || p.height_cm,
      allergies: p.allergies || (saved.allergies ? saved.allergies.join ? saved.allergies.join(", ") : saved.allergies : p.allergies),
      lifestyle: {
        ...p.lifestyle,
        sleep_hours_per_night: p.lifestyle.sleep_hours_per_night || saved.sleep_hours_per_night || saved.sleep_hours || p.lifestyle.sleep_hours_per_night,
      },
      medical_history: {
        ...p.medical_history,
        mental_health_issues: p.medical_history.mental_health_issues || (saved.mental_health_issues ? (Array.isArray(saved.mental_health_issues) ? saved.mental_health_issues.join(", ") : saved.mental_health_issues) : p.medical_history.mental_health_issues),
        diabetes: p.medical_history.diabetes || saved.diabetes || false,
        hypertension: p.medical_history.hypertension || saved.hypertension || false,
      },
    }));
  }, [user]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* --- Basic Info --- */}
      <Section title="👤 Profile">
        <Input name="name" label="Name" value={profile.name} onChange={handleInputChange} required />
        <Input name="age" type="number" label="Age" value={profile.age} onChange={handleInputChange} required />
        <Select name="gender" label="Gender" value={profile.gender} onChange={handleInputChange}>
          <option value="female">Female</option>
          <option value="male">Male</option>
        </Select>
  <Input name="weight_kg" type="number" label="Weight (kg)" value={profile.weight_kg} onChange={handleInputChange} />
  <Input name="height_cm" type="number" label="Height (cm)" value={profile.height_cm} onChange={handleInputChange} />
  <Input name="goal_weight_kg" type="number" label="Goal Weight (kg)" value={profile.goal_weight_kg} onChange={handleInputChange} />
        <Input name="allergies" label="Allergies (comma separated)" value={profile.allergies} onChange={handleInputChange} />
        <Select name="diet_type" label="Diet Type" value={profile.diet_type} onChange={handleInputChange}>
          <option value="vegetarian">Vegetarian</option>
          <option value="non-vegetarian">Non-Vegetarian</option>
        </Select>
      </Section>

      {/* --- Lifestyle --- */}
      <Section title="🏃 Lifestyle">
        <Select name="exercise_freq" label="Exercise Frequency" value={profile.lifestyle.exercise_freq} onChange={(e) => handleInputChange(e, "lifestyle")}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </Select>
  <Input name="sleep_hours_per_night" type="number" label="Sleep Hours per Night" value={profile.lifestyle.sleep_hours_per_night} onChange={(e) => handleInputChange(e, "lifestyle")} />
        <Select name="stress_level" label="Stress Level" value={profile.lifestyle.stress_level} onChange={(e) => handleInputChange(e, "lifestyle")}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </Select>
      </Section>

      {/* --- Medical --- */}
      <Section title="🩺 Medical History">
        <Checkbox name="diabetes" label="Diabetes" checked={profile.medical_history.diabetes} onChange={(e) => handleInputChange(e, "medical_history")} />
        <Checkbox name="hypertension" label="Hypertension" checked={profile.medical_history.hypertension} onChange={(e) => handleInputChange(e, "medical_history")} />
        <Input name="mental_health_issues" label="Mental Health Issues (comma separated)" value={profile.medical_history.mental_health_issues} onChange={(e) => handleInputChange(e, "medical_history")} />
      </Section>

      {/* --- Change --- */}
      <Section title="⚙️ Planned Change / Intervention">
        <textarea
          placeholder="e.g., Start daily jogging, meditate for 10 minutes"
          value={change}
          onChange={(e) => setChange(e.target.value)}
          className="border p-3 rounded-lg w-full h-24"
          required
        ></textarea>
      </Section>

      <div className="flex items-center space-x-3">
        <Input
          type="number"
          min={1}
          max={30}
          value={forecastDays}
          onChange={(e) => setForecastDays(Number(e.target.value))}
          label="Forecast Days"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className={`w-full py-3 rounded-lg text-white font-semibold ${
          loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
        } transition-all`}
      >
        {loading ? "Simulating..." : "Run Simulation"}
      </button>

      {error && <p className="text-red-600 text-center mt-2">{error}</p>}
      </form>
  );
}

const Section = ({ title, children }) => (
  <div className="border-t border-gray-200 pt-4">
    <h2 className="font-semibold text-lg mb-2 text-gray-700">{title}</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
  </div>
);

const Input = ({ label, ...props }) => (
  <div>
    <label className="text-sm font-medium text-gray-600">{label}</label>
    <input {...props} className="border rounded-lg w-full p-2 mt-1 focus:ring-2 focus:ring-blue-400" />
  </div>
);

const Select = ({ label, children, ...props }) => (
  <div>
    <label className="text-sm font-medium text-gray-600">{label}</label>
    <select {...props} className="border rounded-lg w-full p-2 mt-1 focus:ring-2 focus:ring-blue-400">
      {children}
    </select>
  </div>
);

const Checkbox = ({ label, ...props }) => (
  <label className="flex items-center space-x-2">
    <input type="checkbox" {...props} className="w-4 h-4" />
    <span className="text-gray-700">{label}</span>
  </label>
);
