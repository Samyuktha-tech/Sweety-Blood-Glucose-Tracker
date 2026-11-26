
import { useEffect, useState } from "react";
import api from "../services/api";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

function getReadings(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.readings)) return data.readings;
  return [];
}

function getLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function Dashboard() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReadings() {
      try {
        const response = await api.get("/readings");
        setReadings(getReadings(response.data));
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load readings.");
      } finally {
        setLoading(false);
      }
    }

    loadReadings();
  }, []);

  const today = getLocalDateString(new Date());

  const todayReadings = readings.filter(
    (r) => String(r.reading_date).slice(0, 10) === today
  );

  const values = todayReadings.map((r) => Number(r.value));
  const maximum = values.length ? Math.max(...values) : "—";
  const minimum = values.length ? Math.min(...values) : "—";

  const average = values.length
    ? (
        values.reduce((sum, value) => sum + value, 0) / values.length
      ).toFixed(1)
    : "—";

  // Prepare current month's readings for the chart
  const currentMonth = today.slice(0, 7);

  const monthlyReadings = readings.filter((reading) =>
    String(reading.reading_date).slice(0, 7) === currentMonth
  );

  // Group readings by date and calculate daily average
  const groupedReadings = monthlyReadings.reduce((groups, reading) => {
    const date = String(reading.reading_date).slice(0, 10);
    const value = Number(reading.value);

    if (!groups[date]) {
      groups[date] = {
        total: 0,
        count: 0
      };
    }

    groups[date].total += value;
    groups[date].count += 1;

    return groups;
  }, {});

  const chartData = Object.entries(groupedReadings)
    .map(([date, data]) => {
      const [year, month, day] = date.split("-").map(Number);
      const displayDate = new Date(year, month - 1, day);

      return {
        date: date,
        displayDate: displayDate.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short"
        }),
        average: Number((data.total / data.count).toFixed(1))
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  if (loading) {
    return <p className="page-message">Loading dashboard...</p>;
  }

  return (
    <main className="page-content">
      <h1>Good day!</h1>

      <p className="page-subtitle">
        Here's your blood glucose summary for today.
      </p>

      {error && <p className="error">{error}</p>}

      <section className="stats-grid">
        <article className="stat-card">
          <span>Today's readings</span>
          <strong>{todayReadings.length}</strong>
          <small>Out of 4 readings</small>
        </article>

        <article className="stat-card">
          <span>Highest reading</span>
          <strong>{maximum}</strong>
          <small>mg/dL</small>
        </article>

        <article className="stat-card">
          <span>Lowest reading</span>
          <strong>{minimum}</strong>
          <small>mg/dL</small>
        </article>

        <article className="stat-card">
          <span>Average reading</span>
          <strong>{average}</strong>
          <small>mg/dL</small>
        </article>
      </section>

      {/* Monthly glucose trend chart */}
      <section className="content-card monthly-chart-card">
        <h2>Monthly Glucose Trends</h2>

        <p className="chart-subtitle">
          Your daily average blood glucose readings for this month.
        </p>

        {chartData.length === 0 ? (
          <p className="empty-state">
            No readings available for this month yet.
          </p>
        ) : (
          <div className="monthly-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 15, right: 20, left: 5, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="4 4"
                  stroke="#DCE8F2"
                />

                <XAxis
                  dataKey="displayDate"
                  tick={{ fill: "#66819B", fontSize: 12 }}
                  axisLine={{ stroke: "#DCE8F2" }}
                  tickLine={false}
                />

                <YAxis
                  width={55}
                  tick={{ fill: "#66819B", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  domain={["auto", "auto"]}
                  label={{
                    value: "mg/dL",
                    angle: -90,
                    position: "insideLeft",
                    fill: "#66819B",
                    fontSize: 12
                  }}
                />

                <Tooltip
                  contentStyle={{
                    background: "#FFFFFF",
                    border: "1px solid #DCE8F2",
                    borderRadius: "10px",
                    boxShadow: "0 4px 14px rgba(29, 72, 112, 0.10)"
                  }}
                  labelStyle={{
                    color: "#173F68",
                    fontWeight: 700
                  }}
                  formatter={(value) => [
                    `${value} mg/dL`,
                    "Daily average"
                  ]}
                />

                <Line
                  type="monotone"
                  dataKey="average"
                  name="Daily average"
                  stroke="#286FBD"
                  strokeWidth={3}
                  dot={{
                    r: 5,
                    fill: "#286FBD",
                    stroke: "#FFFFFF",
                    strokeWidth: 2
                  }}
                  activeDot={{
                    r: 7,
                    fill: "#1D3F63"
                  }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Today's readings table */}
      <section className="content-card">
        <h2>Today's readings</h2>

        {todayReadings.length === 0 ? (
          <p className="empty-state">
            No readings recorded today. Add your first reading!
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Time slot</th>
                  <th>Glucose value</th>
                </tr>
              </thead>

              <tbody>
                {todayReadings.map((reading) => (
                  <tr key={reading.id}>
                    <td>
                      {String(reading.slot).replaceAll("_", " ")}
                    </td>
                    <td>{reading.value} mg/dL</td>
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
