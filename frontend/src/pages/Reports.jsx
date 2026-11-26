
import { useEffect, useState } from "react";
import api from "../services/api";

function getLocalDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const reportOptions = [
  { id: "daily", label: "Daily" },
  { id: "month", label: "Month-to-date" },
  { id: "previous", label: "Previous month" }
];

function formatSlot(slot) {
  const names = {
    morning: "Morning",
    after_breakfast: "After Breakfast",
    after_lunch: "After Lunch",
    after_dinner: "After Dinner"
  };

  return names[slot] || slot;
}

export default function Reports() {
  const [activeReport, setActiveReport] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(getLocalDate());
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReport = async () => {
      setLoading(true);
      setError("");
      setReportData(null);

      try {
        let response;

        if (activeReport === "daily") {
          response = await api.get("/reports/daily", {
            params: { date: selectedDate }
          });
        } else if (activeReport === "month") {
          response = await api.get("/reports/month-to-date");
        } else {
          response = await api.get("/reports/previous-month");
        }

        setReportData(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load report."
        );
      } finally {
        setLoading(false);
      }
    };

    loadReport();
  }, [activeReport, selectedDate]);

  const summary = reportData?.summary;

  const reportTitle =
    activeReport === "daily"
      ? "Daily Report"
      : activeReport === "month"
        ? "Month-to-Date Report"
        : "Previous Month Report";

  const periodDescription =
    activeReport === "daily"
      ? `Selected date: ${selectedDate}`
      : activeReport === "month"
        ? "1st of this month to today"
        : "Complete previous calendar month";

  return (
    <main className="page-content">
      <h1>Sweety – Glucose Reports</h1>
      <p className="page-subtitle">
        View and understand your blood glucose history.
      </p>

      <section className="content-card">
        <div className="report-tabs">
          {reportOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className={
                activeReport === option.id
                  ? "report-tab active"
                  : "report-tab"
              }
              onClick={() => setActiveReport(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>

        {activeReport === "daily" && (
          <div className="report-date-picker">
            <label htmlFor="report-date">Select date</label>
            <input
              id="report-date"
              type="date"
              value={selectedDate}
              max={getLocalDate()}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        )}

        <h2>{reportTitle}</h2>
        <p className="report-period">{periodDescription}</p>

        {loading ? (
          <p className="page-message">Loading report...</p>
        ) : error ? (
          <p className="error">{error}</p>
        ) : summary ? (
          <>
            <div className="stats-grid report-stats">
              <article className="stat-card">
                <span>Highest reading</span>
                <strong>{summary.max ?? "—"}</strong>
                <small>mg/dL</small>
              </article>

              <article className="stat-card">
                <span>Lowest reading</span>
                <strong>{summary.min ?? "—"}</strong>
                <small>mg/dL</small>
              </article>

              <article className="stat-card">
                <span>Average reading</span>
                <strong>
                  {summary.average === null
                    ? "—"
                    : Number(summary.average).toFixed(1)}
                </strong>
                <small>mg/dL</small>
              </article>

              <article className="stat-card">
                <span>Total readings</span>
                <strong>{summary.count}</strong>
                <small>readings</small>
              </article>
            </div>

            {activeReport === "daily" && (
              <section className="daily-report-readings">
                <h2>Individual Readings</h2>

                {!reportData.readings ||
                reportData.readings.length === 0 ? (
                  <p className="empty-state">
                    No readings recorded for this date.
                  </p>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Time Slot</th>
                          <th>Glucose Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.readings.map((reading) => (
                          <tr key={reading.id}>
                            <td>{formatSlot(reading.slot)}</td>
                            <td>{reading.value} mg/dL</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {summary.count === 0 && activeReport !== "daily" && (
              <p className="empty-state">
                No readings found for this reporting period.
              </p>
            )}
          </>
        ) : (
          <p className="empty-state">No report data available.</p>
        )}
      </section>
    </main>
  );
}
