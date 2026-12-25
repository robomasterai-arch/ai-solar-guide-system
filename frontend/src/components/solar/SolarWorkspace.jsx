import React, { useState } from "react";
import SolarScene3D from "./SolarScene3D";

// Used until the user has calculated a system in the Solar Calculator.
const DEFAULT_SYSTEM = {
  panelCount: 1,
  panelCapacityWatts: 550,
  batteryCapacityKwh: 1.59,
  loadWatts: 148,
};

const styles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 18,
    width: "100%",
    color: "var(--text-primary, #e5e7eb)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  title: {
    margin: 0,
    fontSize: 22,
    fontWeight: 700,
  },
  subtitle: {
    margin: "6px 0 0",
    color: "var(--text-secondary, #94a3b8)",
    fontSize: 13,
  },
  panel: {
    background: "var(--panel-bg, #111827)",
    border: "1px solid var(--panel-border, #263244)",
    borderRadius: 12,
    padding: 16,
  },
  controls: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: 16,
  },
  label: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    fontSize: 13,
    marginBottom: 9,
  },
  range: {
    width: "100%",
    accentColor: "#38bdf8",
  },
  button: {
    border: "1px solid #334155",
    background: "#1e293b",
    color: "#e2e8f0",
    borderRadius: 8,
    padding: "10px 15px",
    cursor: "pointer",
    fontWeight: 600,
  },
  activeButton: {
    background: "#075985",
    border: "1px solid #0ea5e9",
    color: "#fff",
  },
  runButton: {
    border: 0,
    background: "#0284c7",
    color: "#fff",
    borderRadius: 8,
    padding: "11px 18px",
    cursor: "pointer",
    fontWeight: 700,
  },
  metrics: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
    gap: 12,
  },
  metric: {
    background: "var(--metric-bg, #172033)",
    border: "1px solid var(--panel-border, #263244)",
    borderRadius: 10,
    padding: 14,
  },
  metricLabel: {
    color: "var(--text-secondary, #94a3b8)",
    fontSize: 12,
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 21,
    fontWeight: 700,
  },
  message: {
    padding: 12,
    borderRadius: 8,
    background: "#172033",
    color: "#cbd5e1",
    fontSize: 13,
  },
};

function getNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export default function SolarWorkspace({ system }) {
  const design = system ?? DEFAULT_SYSTEM;
  const maxLoad = Math.max(
    2000,
    Math.ceil((design.loadWatts * 1.5) / 100) * 100
  );

  const [sunlight, setSunlight] = useState(80);
  const [battery, setBattery] = useState(60);
  const [load, setLoad] = useState(design.loadWatts);
  const [isNight, setIsNight] = useState(false);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runSimulation(nightMode = isNight) {
    setLoading(true);
    setError("");

    const effectiveSunlight = nightMode ? 0 : sunlight;

    try {
      const response = await fetch("/api/solar/simulate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          panel_capacity_watts: design.panelCapacityWatts,
          sunlight_percent: effectiveSunlight,
          load_watts: load,
          battery_capacity_kwh: design.batteryCapacityKwh,
          battery_soc_percent: battery,
          simulation_minutes: 15,
          grid_available: true,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Simulation request failed."
        );
      }

      const simulation = data.simulation ?? data;

      setResult(simulation);

      // Update battery slider from the backend result.
      const updatedSoc =
        simulation?.battery?.current_soc_percent ??
        simulation?.battery?.final_soc_percent ??
        simulation?.battery?.soc_percent;

      if (updatedSoc !== undefined && updatedSoc !== null) {
        setBattery(Math.min(100, Math.max(0, getNumber(updatedSoc))));
      }

      setIsNight(nightMode);
    } catch (err) {
      setError(err.message || "Could not connect to the simulation API.");
    } finally {
      setLoading(false);
    }
  }

  const solar = result?.solar ?? {};
  const loadResult = result?.load ?? {};
  const batteryResult = result?.battery ?? {};

  const generation = getNumber(solar.generation_watts);
  const solarToLoad = getNumber(solar.solar_to_load_watts);
  const batteryCharge = getNumber(solar.battery_charge_watts);

  const gridExport = getNumber(solar.grid_export_watts);

  const batteryToLoad = getNumber(
    loadResult.battery_to_load_watts ??
      batteryResult.battery_to_load_watts
  );

  const gridImport = getNumber(
    loadResult.grid_import_watts ??
      result?.grid?.grid_import_watts
  );

  const unserved = getNumber(
    loadResult.unserved_watts ??
      result?.load?.unserved_load_watts
  );

  const currentSoc = getNumber(
    batteryResult.current_soc_percent ??
      batteryResult.final_soc_percent ??
      battery
  );

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Solar System Workspace</h2>
          <p style={styles.subtitle}>
            {system ? "Your calculated system" : "Example system"}:{" "}
            {design.panelCount}{" "}
            {design.panelCount === 1 ? "panel" : "panels"} (
            {design.panelCapacityWatts} W),{" "}
            {design.batteryCapacityKwh} kWh battery
          </p>
        </div>

        <div
          style={{
            padding: "7px 12px",
            borderRadius: 20,
            background: isNight ? "#312e81" : "#713f12",
            color: "#fff",
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          {isNight ? "NIGHT MODE" : "DAY MODE"}
        </div>
      </div>

      {/* 3D installation */}
      <SolarScene3D
        panelCount={design.panelCount}
        sunlightPercent={isNight ? 0 : sunlight}
        batterySoc={currentSoc}
        isNight={isNight}
        result={result}
      />

      {/* Controls */}
      <section style={styles.panel}>
        <h3 style={{ marginTop: 0, marginBottom: 16 }}>
          Simulation Controls
        </h3>

        <div style={styles.controls}>
          <div>
            <div style={styles.label}>
              <span>Sunlight intensity</span>
              <strong>{sunlight}%</strong>
            </div>

            <input
              style={styles.range}
              type="range"
              min="0"
              max="100"
              value={sunlight}
              onChange={(event) =>
                setSunlight(Number(event.target.value))
              }
              disabled={isNight}
            />

            <p style={styles.subtitle}>
              {isNight
                ? "Night mode: sunlight is forced to 0%."
                : "Adjust available sunlight for the simulation."}
            </p>
          </div>

          <div>
            <div style={styles.label}>
              <span>Battery charge</span>
              <strong>{battery.toFixed(1)}%</strong>
            </div>

            <input
              style={styles.range}
              type="range"
              min="0"
              max="100"
              value={battery}
              onChange={(event) =>
                setBattery(Number(event.target.value))
              }
            />

            <p style={styles.subtitle}>
              Battery capacity: {design.batteryCapacityKwh} kWh
            </p>
          </div>

          <div>
            <div style={styles.label}>
              <span>Home load</span>
              <strong>{load} W</strong>
            </div>

            <input
              style={styles.range}
              type="range"
              min="0"
              max={maxLoad}
              step="1"
              value={load}
              onChange={(event) =>
                setLoad(Number(event.target.value))
              }
            />

            <p style={styles.subtitle}>
              Adjust the electricity demand of the home.
            </p>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            marginTop: 20,
          }}
        >
          <button
            type="button"
            style={{
              ...styles.button,
              ...(!isNight ? styles.activeButton : {}),
            }}
            disabled={loading}
            onClick={() => runSimulation(false)}
          >
            <span>☀️</span> Day Mode
          </button>

          <button
            type="button"
            style={{
              ...styles.button,
              ...(isNight ? styles.activeButton : {}),
            }}
            disabled={loading}
            onClick={() => runSimulation(true)}
          >
            <span>🌙</span> Night Mode
          </button>

          <button
            type="button"
            style={styles.runButton}
            disabled={loading}
            onClick={() => runSimulation(isNight)}
          >
            {loading ? "Simulating..." : "Run Simulation"}
          </button>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div
          style={{
            ...styles.message,
            background: "#451a1a",
            color: "#fecaca",
          }}
        >
          <strong>Simulation Error:</strong> {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <>
          <section style={styles.panel}>
            <h3 style={{ marginTop: 0 }}>Simulation Results</h3>

            <div style={styles.metrics}>
              <div style={styles.metric}>
                <div style={styles.metricLabel}>Solar Generation</div>
                <div style={styles.metricValue}>
                  {generation.toFixed(0)} W
                </div>
              </div>

              <div style={styles.metric}>
                <div style={styles.metricLabel}>Solar to Home</div>
                <div style={styles.metricValue}>
                  {solarToLoad.toFixed(0)} W
                </div>
              </div>

              <div style={styles.metric}>
                <div style={styles.metricLabel}>Battery Charging</div>
                <div style={styles.metricValue}>
                  {batteryCharge.toFixed(0)} W
                </div>
              </div>

              <div style={styles.metric}>
                <div style={styles.metricLabel}>Battery to Load</div>
                <div style={styles.metricValue}>
                  {batteryToLoad.toFixed(0)} W
                </div>
              </div>

              <div style={styles.metric}>
                <div style={styles.metricLabel}>Grid Import</div>
                <div style={styles.metricValue}>
                  {gridImport.toFixed(0)} W
                </div>
              </div>

              <div style={styles.metric}>
                <div style={styles.metricLabel}>Grid Export</div>
                <div style={styles.metricValue}>
                  {gridExport.toFixed(0)} W
                </div>
              </div>

              <div style={styles.metric}>
                <div style={styles.metricLabel}>Battery Charge</div>
                <div style={styles.metricValue}>
                  {currentSoc.toFixed(1)}%
                </div>
              </div>
            </div>
          </section>

          <section style={styles.panel}>
            <h3 style={{ marginTop: 0 }}>Energy System Status</h3>

            <div style={styles.message}>
              <p>
                <strong>Mode:</strong>{" "}
                {isNight ? "Night" : "Day"}
              </p>

              <p>
                <strong>Solar generation:</strong>{" "}
                {generation > 0 ? "Active" : "Stopped"}
              </p>

              <p>
                <strong>Battery:</strong>{" "}
                {batteryCharge > 0
                  ? "Charging"
                  : batteryToLoad > 0
                    ? "Supplying home"
                    : "Idle"}
              </p>

              <p>
                <strong>Grid:</strong>{" "}
                {gridImport > 0
                  ? `Supplying ${gridImport.toFixed(0)} W`
                  : gridExport > 0
                    ? `Receiving ${gridExport.toFixed(0)} W`
                    : "Not importing power"}
              </p>

              {unserved > 0 && (
                <p style={{ color: "#fca5a5" }}>
                  <strong>Unserved load:</strong>{" "}
                  {unserved.toFixed(0)} W
                </p>
              )}
            </div>
          </section>
        </>
      )}

      {!result && !error && (
        <div style={styles.message}>
          Select Day or Night mode, then run the simulation to see
          energy flow and system readings.
        </div>
      )}
    </div>
  );
}