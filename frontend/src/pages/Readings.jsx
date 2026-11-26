
import { useEffect, useState } from "react";
import api from "../services/api";

const emptyForm = {
  reading_date: new Date().toLocaleDateString("en-CA"),
  slot: "morning",
  value: ""
};

function getReadings(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.readings)) return data.readings;
  return [];
}

export default function Readings() {
  const [readings, setReadings] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadReadings = async () => {
    try {
      const response = await api.get("/readings");
      setReadings(getReadings(response.data));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load readings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReadings();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const payload = {
        ...form,
        value: Number(form.value)
      };

      if (editingId) {
        await api.put(`/readings/${editingId}`, payload);
        setMessage("Reading updated successfully!");
      } else {
        await api.post("/readings", payload);
        setMessage("Reading added successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadReadings();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save reading.");
    }
  };

  const handleEdit = (reading) => {
    setEditingId(reading.id);
    setForm({
      reading_date: String(reading.reading_date).slice(0, 10),
      slot: reading.slot,
      value: String(reading.value)
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this reading?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await api.delete(`/readings/${id}`);
      setMessage("Reading deleted successfully!");
      await loadReadings();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete reading.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
  };

  return (
    <main className="page-content">
      <h1>My Readings</h1>
      <p className="page-subtitle">Record and manage your glucose readings.</p>

      <section className="content-card">
        <h2>{editingId ? "Edit Reading" : "Add New Reading"}</h2>

        <form className="reading-form" onSubmit={handleSubmit}>
          <div>
            <label>Date</label>
            <input
              type="date"
              name="reading_date"
              value={form.reading_date}
              max={new Date().toLocaleDateString("en-CA")}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Time Slot</label>
            <select name="slot" value={form.slot} onChange={handleChange}>
              <option value="morning">Morning (Fasting)</option>
              <option value="after_breakfast">After Breakfast</option>
              <option value="after_lunch">After Lunch</option>
              <option value="after_dinner">After Dinner</option>
            </select>
          </div>

          <div>
            <label>Glucose Value (mg/dL)</label>
            <input
              type="number"
              name="value"
              min="40"
              max="600"
              step="1"
              value={form.value}
              onChange={handleChange}
              placeholder="Enter value"
              required
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="primary-button">
              {editingId ? "Update Reading" : "Add Reading"}
            </button>

            {editingId && (
              <button type="button" className="secondary-button" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>

        {message && <p className="success-message">{message}</p>}
        {error && <p className="error">{error}</p>}
      </section>

      <section className="content-card">
        <h2>All Readings</h2>

        {loading ? (
          <p>Loading readings...</p>
        ) : readings.length === 0 ? (
          <p className="empty-state">No readings found. Add your first reading above.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Value (mg/dL)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {readings.map((reading) => (
                  <tr key={reading.id}>
                    <td>{String(reading.reading_date).slice(0, 10)}</td>
                    <td>{String(reading.slot).replaceAll("_", " ")}</td>
                    <td>{reading.value}</td>
                    <td className="action-buttons">
                      <button className="edit-button" onClick={() => handleEdit(reading)}>
                        Edit
                      </button>
                      <button className="delete-button" onClick={() => handleDelete(reading.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
