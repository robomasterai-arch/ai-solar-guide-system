import { useState } from "react";

const WIDTH = 720;
const LEFT = 52;
const RIGHT = 24;
const TOP = 12;

const POWER_SERIES = [
  { key: "solar_watts", name: "Solar", color: "#eb6834" },
  { key: "load_watts", name: "Home load", color: "#2a78d6" },
  { key: "grid_import_watts", name: "Grid import", color: "#4a3aa7" },
];

const BATTERY_SERIES = [
  { key: "battery_soc_percent", name: "Battery", color: "#16834b" },
];

const time = (hour) => `${String(hour).padStart(2, "0")}:00`;

function niceMax(value) {
  const step = 10 ** Math.floor(Math.log10(value || 1));
  return [1, 2, 4, 5, 10].map((n) => n * step).find((n) => n >= value);
}

function LineChart({ title, hours, series, max, unit, height, hover, setHover }) {
  const plotHeight = height - TOP - 26;
  const x = (hour) => LEFT + (hour * (WIDTH - LEFT - RIGHT)) / 23;
  const y = (value) => TOP + plotHeight * (1 - value / max);

  function handleMove(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const position = ((event.clientX - box.left) / box.width) * WIDTH;
    const hour = Math.round(
      ((position - LEFT) / (WIDTH - LEFT - RIGHT)) * 23
    );
    setHover(Math.min(23, Math.max(0, hour)));
  }

  return (
    <div className="day-chart">
      <div className="day-chart-head">
        <h4>{title}</h4>

        {series.length > 1 && (
          <div className="day-chart-legend">
            {series.map((item) => (
              <span key={item.key}>
                <i style={{ background: item.color }} /> {item.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="day-chart-plot">
        <svg
          viewBox={`0 0 ${WIDTH} ${height}`}
          role="img"
          aria-label={`${title}, hour by hour. Values are in the table below.`}
          onPointerMove={handleMove}
          onPointerDown={handleMove}
          onPointerLeave={() => setHover(null)}
        >
          {[0, 0.5, 1].map((part) => (
            <g key={part}>
              <line
                x1={LEFT}
                x2={WIDTH - RIGHT}
                y1={y(max * part)}
                y2={y(max * part)}
                stroke="#e4eae6"
              />
              <text x={LEFT - 8} y={y(max * part) + 4} textAnchor="end">
                {max * part}
                {unit === "%" ? "%" : ""}
              </text>
            </g>
          ))}

          {[0, 6, 12, 18, 23].map((hour) => (
            <text key={hour} x={x(hour)} y={height - 6} textAnchor="middle">
              {time(hour)}
            </text>
          ))}

          {hover !== null && (
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={TOP}
              y2={TOP + plotHeight}
              stroke="#929d96"
            />
          )}

          {series.map((item) => (
            <g key={item.key}>
              <polyline
                fill="none"
                stroke={item.color}
                strokeWidth="2"
                strokeLinejoin="round"
                points={hours
                  .map((row) => `${x(row.hour)},${y(row[item.key])}`)
                  .join(" ")}
              />

              {hover !== null && (
                <circle
                  cx={x(hover)}
                  cy={y(hours[hover][item.key])}
                  r="4.5"
                  fill={item.color}
                  stroke="#fff"
                  strokeWidth="2"
                />
              )}
            </g>
          ))}
        </svg>

        {hover !== null && (
          <div
            className="day-chart-tooltip"
            style={
              hover < 12
                ? { left: `${(x(hover) / WIDTH) * 100 + 2}%` }
                : { right: `${100 - (x(hover) / WIDTH) * 100 + 2}%` }
            }
          >
            <strong>{time(hover)}</strong>
            {series.map((item) => (
              <span key={item.key}>
                <i style={{ background: item.color }} /> {item.name}:{" "}
                {Math.round(hours[hover][item.key])} {unit}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DayChart({ hours }) {
  const [hover, setHover] = useState(null);

  const maxPower = niceMax(
    Math.max(
      ...hours.flatMap((row) => POWER_SERIES.map((item) => row[item.key]))
    )
  );

  return (
    <>
      <LineChart
        title="Power (W)"
        hours={hours}
        series={POWER_SERIES}
        max={maxPower}
        unit="W"
        height={260}
        hover={hover}
        setHover={setHover}
      />

      <LineChart
        title="Battery level (%)"
        hours={hours}
        series={BATTERY_SERIES}
        max={100}
        unit="%"
        height={150}
        hover={hover}
        setHover={setHover}
      />

      <details className="day-chart-table">
        <summary>Show hourly values</summary>

        <table className="report-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Solar (W)</th>
              <th>Home (W)</th>
              <th>Grid (W)</th>
              <th>Battery (%)</th>
            </tr>
          </thead>
          <tbody>
            {hours.map((row) => (
              <tr key={row.hour}>
                <td>{time(row.hour)}</td>
                <td>{Math.round(row.solar_watts)}</td>
                <td>{Math.round(row.load_watts)}</td>
                <td>{Math.round(row.grid_import_watts)}</td>
                <td>{Math.round(row.battery_soc_percent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
