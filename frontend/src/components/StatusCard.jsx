const StatusCard = ({ response }) => {
  const { risk_level, confidence, mental_state, summary, advice, new_symptoms, vitals } = response;

  return (
    <div
      style={{
        marginTop: "20px",
        padding: "20px",
        border: "1px solid #ccc",
        borderRadius: "10px",
        backgroundColor: "#f4f4f4",
      }}
    >
      <h3>🧠 Clone Simulation Result</h3>

      <p><strong>🩺 Risk Level:</strong> {risk_level}</p>
      <p><strong>📊 Confidence:</strong> {confidence}%</p>
      <p><strong>🧠 Mental State:</strong> {mental_state}</p>
      <p><strong>📝 Summary:</strong> {summary}</p>
      <p><strong>💡 Advice:</strong> {advice}</p>

      {new_symptoms?.length > 0 && (
        <p><strong>⚠️ New Symptoms:</strong> {new_symptoms.join(", ")}</p>
      )}

      {vitals && (
        <div style={{ marginTop: "15px" }}>
          <h4>🩺 Vitals:</h4>
          <ul>
            <li><strong>Blood Pressure:</strong> {vitals.bp}</li>
            <li><strong>Heart Rate:</strong> {vitals.hr}</li>
            <li><strong>Respiratory Rate:</strong> {vitals.respiratory_rate}</li>
            <li><strong>SpO2:</strong> {vitals.spo2}</li>
            <li><strong>Temperature:</strong> {vitals.temperature}</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default StatusCard;
