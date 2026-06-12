import { useState } from "react";
import "./App.css";

const API_BASE = import.meta.env.DEV ? "http://127.0.0.1:8000" : "";

function App() {
  const [screen, setScreen] = useState("login");
  const [user, setUser] = useState({ name: "", email: "", password: "" });
  const [assistType, setAssistType] = useState("");
  const [message, setMessage] = useState("");
  const [mobilityOption, setMobilityOption] = useState("");
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const [reminderTitle, setReminderTitle] = useState("");
  const [reminderDate, setReminderDate] = useState("");
  const [reminderTime, setReminderTime] = useState("");
  const [savedRecords, setSavedRecords] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (!user.name || !user.email || !user.password) {
      setStatusMessage("Please enter name, email and password.");
      return;
    }

    setStatusMessage("");
    setScreen("dashboard");
  };

  const chooseFeature = (type) => {
    setAssistType(type);
    setStatusMessage("");
    setScreen(type);
  };

  const submitRequest = async () => {
    const payload = {
      name: user.name,
      email: user.email,
      assist_type: assistType,
      message: null,
      mobility_option: null,
      reminder_title: null,
      reminder_date: null,
      reminder_time: null,
    };

    if (assistType === "Speech Assist") {
      if (!message) {
        setStatusMessage("Please type a message.");
        return;
      }
      payload.message = message;
    }

    if (assistType === "Mobility Assist") {
      if (!fromLocation || !toLocation || !mobilityOption) {
        setStatusMessage("Please enter from location, destination, and mobility option.");
        return;
      }
      payload.mobility_option = `From: ${fromLocation} | To: ${toLocation} | Support: ${mobilityOption}`;
    }

    if (assistType === "Reminder Assist") {
      if (!reminderTitle || !reminderDate || !reminderTime) {
        setStatusMessage("Please complete reminder title, date and time.");
        return;
      }
      payload.reminder_title = reminderTitle;
      payload.reminder_date = reminderDate;
      payload.reminder_time = reminderTime;
    }

    try {
      const response = await fetch(`${API_BASE}/api/assist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        setStatusMessage("Error saving data. Check backend and Supabase.");
        return;
      }

      const result = await response.json();
      setStatusMessage(result.message);

      const recordsResponse = await fetch(
        `${API_BASE}/api/assist?email=${encodeURIComponent(user.email)}`
      );

      const recordsData = await recordsResponse.json();
      setSavedRecords(recordsData.records);

      setScreen("confirmation");
    } catch (error) {
      setStatusMessage("Connection error. Make sure backend is running.");
    }
  };

  const returnDashboard = () => {
    setMessage("");
    setFromLocation("");
    setToLocation("");
    setMobilityOption("");
    setFromLocation("");
    setToLocation("");
    setReminderTitle("");
    setReminderDate("");
    setReminderTime("");
    setStatusMessage("");
    setScreen("dashboard");
  };

  return (
    <div className="app">
      <div className="phone">
        <header>
          <h1>DisAssist AI</h1>
          <p>Accessible support for daily independence</p>
        </header>

        {screen === "login" && (
          <form className="card" onSubmit={handleLogin}>
            <h2>Login</h2>

            <input
              type="text"
              placeholder="Full name"
              value={user.name}
              onChange={(e) => setUser({ ...user, name: e.target.value })}
            />

            <input
              type="email"
              placeholder="Email address"
              value={user.email}
              onChange={(e) => setUser({ ...user, email: e.target.value })}
            />

            <input
              type="password"
              placeholder="Password"
              value={user.password}
              onChange={(e) => setUser({ ...user, password: e.target.value })}
            />

            <button type="submit">Login</button>
          </form>
        )}

        {screen === "dashboard" && (
          <div className="card">
            <h2>Welcome, {user.name}</h2>
            <p className="small-text">Choose the support you need today.</p>

            <button onClick={() => chooseFeature("Speech Assist")}>
              Speech Assist
            </button>

            <button onClick={() => chooseFeature("Mobility Assist")}>
              Mobility Assist
            </button>

            <button onClick={() => chooseFeature("Reminder Assist")}>
              Reminder Assist
            </button>
          </div>
        )}

        {screen === "Speech Assist" && (
          <div className="card">
            <h2>Speech Assist</h2>
            <p className="small-text">
              Type a message and DisAssist AI will prepare it for voice support.
            </p>

            <textarea
              placeholder="Type your message here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            {message && (
              <div className="preview">
                <strong>Preview:</strong>
                <p>{message}</p>
              </div>
            )}

            <button
              onClick={() => {
                if (!message) {
                  setStatusMessage("Please type a message.");
                  return;
        }

    const speech = new SpeechSynthesisUtterance(message);
    speech.lang = "en-US";
    speech.rate = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);

    submitRequest();
  }}
>
  Generate Voice Message
</button>
            <button className="secondary" onClick={returnDashboard}>Back</button>
          </div>
        )}

        {screen === "Mobility Assist" && (
  <div className="card">
    <h2>Mobility Assist</h2>
    <p className="small-text">
      Enter your route details and select mobility support.
    </p>

    <input
      type="text"
      placeholder="From location"
      value={fromLocation}
      onChange={(e) => setFromLocation(e.target.value)}
    />

    <input
      type="text"
      placeholder="Destination"
      value={toLocation}
      onChange={(e) => setToLocation(e.target.value)}
    />

    <select
      value={mobilityOption}
      onChange={(e) => setMobilityOption(e.target.value)}
    >
      <option value="">Select option</option>
      <option value="Wheelchair accessible route">
        Wheelchair accessible route
      </option>
      <option value="Step-free navigation">Step-free navigation</option>
      <option value="Reduced walking distance">
        Reduced walking distance
      </option>
      <option value="Elderly-friendly route">Elderly-friendly route</option>
    </select>

    <button onClick={submitRequest}>Save Mobility Support</button>
    <button className="secondary" onClick={returnDashboard}>Back</button>
  </div>
)}

        {screen === "Reminder Assist" && (
          <div className="card">
            <h2>Reminder Assist</h2>
            <p className="small-text">Save an important reminder.</p>

            <input
              type="text"
              placeholder="Reminder title"
              value={reminderTitle}
              onChange={(e) => setReminderTitle(e.target.value)}
            />

            <input
              type="date"
              value={reminderDate}
              onChange={(e) => setReminderDate(e.target.value)}
            />

            <input
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
            />

            <button onClick={submitRequest}>Save Reminder</button>
            <button className="secondary" onClick={returnDashboard}>Back</button>
          </div>
        )}

        {screen === "confirmation" && (
          <div className="card">
            <h2>Action Completed</h2>
            <p className="success">{statusMessage}</p>

            <div className="summary">
              <h3>Saved records from Supabase</h3>

              {savedRecords.length === 0 && <p>No records found.</p>}

              {savedRecords.map((record) => (
                <div className="record" key={record.id}>
                  <strong>{record.assist_type}</strong>

                  {record.message && <p>Message: {record.message}</p>}
                  {record.mobility_option && (
                    <p>Mobility: {record.mobility_option}</p>
                  )}
                  {record.reminder_title && (
                    <p>Reminder: {record.reminder_title}</p>
                  )}
                  {record.reminder_date && <p>Date: {record.reminder_date}</p>}
                  {record.reminder_time && <p>Time: {record.reminder_time}</p>}

                  <small>Status: {record.status}</small>
                </div>
              ))}
            </div>

            <button onClick={returnDashboard}>Return to Dashboard</button>
          </div>
        )}

        {statusMessage && screen !== "confirmation" && (
          <p className="status">{statusMessage}</p>
        )}
      </div>
    </div>
  );
}

export default App;