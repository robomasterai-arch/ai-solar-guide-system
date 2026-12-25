import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Report({
  appliances,
  summary,
  solar,
  battery,
  inverter,
  explanation,
  day,
  savings,
  ready,
  onStart,
}) {
  if (!ready) {
    return (
      <div className="empty-state">
        <h2>No report yet</h2>
        <p>Calculate your solar system first to create a report.</p>
        <button className="calculate-button" onClick={onStart}>
          Go to Solar Calculator
        </button>
      </div>
    );
  }

  const rows = [
    ["Connected load", summary.connected_load_watts, "W"],
    ["Estimated peak load", summary.estimated_peak_load_watts, "W"],
    ["Daily consumption", summary.daily_energy_kwh, "kWh"],
    ["Monthly consumption", summary.monthly_energy_kwh, "kWh"],
    [`Solar panels (${solar.panel_wattage} W each)`, solar.number_of_panels, ""],
    ["Installed solar capacity", solar.installed_capacity_kw, "kW"],
    ["Daily solar generation", solar.estimated_daily_generation_kwh, "kWh"],
    [
      `Battery capacity (${battery.backup_hours} hours backup)`,
      battery.estimated_capacity_kwh,
      "kWh",
    ],
    ["Inverter capacity", inverter.recommended_capacity_kw, "kW"],
    ["Daily energy from solar", day?.totals.solar_share_percent, "%"],
  ];

  if (savings) {
    rows.push(
      ["Monthly savings", savings.monthly_savings.toLocaleString(), ""],
      ["Yearly savings", savings.yearly_savings.toLocaleString(), ""]
    );

    if (savings.payback_years !== null) {
      rows.push(["Payback time", savings.payback_years, "years"]);
    }
  }

  return (
    <section className="calculator report">
      <div className="section-heading">
        <div>
          <h2>Solar System Report</h2>
          <p>Estimate based on your appliances.</p>
        </div>
        <button className="no-print" onClick={() => window.print()}>
          Print / Save PDF
        </button>
      </div>

      <h3>Appliances</h3>
      <table className="report-table">
        <thead>
          <tr>
            <th>Appliance</th>
            <th>Watts</th>
            <th>Quantity</th>
            <th>Hours / day</th>
          </tr>
        </thead>
        <tbody>
          {appliances.map((item) => (
            <tr key={item.rowId}>
              <td>{item.name}</td>
              <td>{item.watts}</td>
              <td>{item.quantity}</td>
              <td>{item.hours_per_day}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Recommended system</h3>
      <table className="report-table">
        <tbody>
          {rows.map(([label, value, unit]) => (
            <tr key={label}>
              <td>{label}</td>
              <td>
                {value ?? "--"} {unit}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {explanation && (
        <div className="markdown-content">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {explanation}
          </ReactMarkdown>
        </div>
      )}

      <p>
        <small>
          Preliminary estimate only. {savings?.note} Have a qualified electrician check the
          design before you buy or install equipment.
        </small>
      </p>
    </section>
  );
}
