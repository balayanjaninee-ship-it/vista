import { useCallback, useEffect, useState } from "react";
import panelco3Logo from "./assets/panelco3-logo.png";
import "./styles/vehicle-checklist.css";

const PREFIX = "dvlic_";

const FIELD_IDS: string[] = [
  "plate_no", "date_time_dispatched", "driver_name", "cellphone_number",
  "kmage", "time_dispatched", "car_washed", "remarks",
  "checked_by", "approved_by",
];

export const CHECKLIST_ITEMS: { id: string; no: number | null; label: string }[] = [
  { id: "item_1", no: 1, label: "Hand and Foot Brake" },
  { id: "item_2", no: 2, label: "Headlights" },
  { id: "item_3", no: 3, label: "Tail Lights" },
  { id: "item_4", no: 4, label: "Signal Lights" },
  { id: "item_5", no: 5, label: "Engine oil" },
  { id: "item_6", no: 6, label: "Radiator Water" },
  { id: "item_7", no: 7, label: "Battery" },
  { id: "item_8", no: 8, label: "Air" },
  { id: "item_9", no: 9, label: "Gas" },
  { id: "item_10", no: 10, label: "Engine" },
  { id: "item_11", no: 11, label: "Tires" },
  { id: "item_12", no: 12, label: "Wiper Blade" },
  { id: "item_13", no: 13, label: "Windshield" },
  { id: "item_14", no: 14, label: "Bumper" },
  { id: "item_15", no: 15, label: "Horn" },
  { id: "item_16", no: 16, label: "Side Mirror" },
  { id: "item_17", no: 17, label: "Center Mirror" },
  { id: "item_18", no: 18, label: "Upholstery" },
  { id: "item_19", no: 19, label: "Seat Belt" },
  { id: "item_20", no: 20, label: "Doors" },
  { id: "item_21", no: 21, label: "Door Glass" },
  { id: "item_22", no: 22, label: "Body" },
  { id: "item_23", no: 23, label: "Early Warning Device" },
  { id: "item_24", no: 24, label: "Tools" },
  { id: "item_25", no: 25, label: "Photocopy of Vehicle Registration" },
  { id: "item_26", no: 26, label: "Others (Specify)" },
  { id: "item_27", no: null, label: "Cleanliness" },
];

function readField(id: string): string {
  try { return localStorage.getItem(PREFIX + id) ?? ""; } catch { return ""; }
}
function writeField(id: string, value: string): void {
  try {
    if (value) localStorage.setItem(PREFIX + id, value);
    else localStorage.removeItem(PREFIX + id);
  } catch { /* ignore */ }
}

export function readChecklistDraft(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const id of FIELD_IDS) out[id] = readField(id);
  for (const item of CHECKLIST_ITEMS) {
    out[item.id + "_status"] = readField(item.id + "_status");
    out[item.id + "_remarks"] = readField(item.id + "_remarks");
  }
  return out;
}
export function clearChecklistDraft(): void {
  try {
    for (const id of FIELD_IDS) localStorage.removeItem(PREFIX + id);
    for (const item of CHECKLIST_ITEMS) {
      localStorage.removeItem(PREFIX + item.id + "_status");
      localStorage.removeItem(PREFIX + item.id + "_remarks");
    }
  } catch { /* ignore */ }
}

interface Props { defaults?: Record<string, string>; }

const inp: React.CSSProperties = {
  width: "100%", border: "none", borderBottom: "1px solid #000",
  background: "transparent", fontFamily: "Times New Roman, Times, serif",
  fontSize: 9, padding: "0 2px", outline: "none",
};

export default function VehicleChecklistForm({ defaults }: Props) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const draft = readChecklistDraft();
    const merged = { ...draft };
    if (defaults) for (const [k, v] of Object.entries(defaults)) if (!merged[k]) merged[k] = v;
    return merged;
  });
  useEffect(() => {
    if (!defaults) return;
    setValues((prev) => {
      const next = { ...prev }; let changed = false;
      for (const [k, v] of Object.entries(defaults)) if (!next[k]) { next[k] = v; changed = true; }
      return changed ? next : prev;
    });
  }, [defaults]);

  const handle = useCallback((id: string, value: string) => {
    setValues((prev) => ({ ...prev, [id]: value }));
    writeField(id, value);
  }, []);

  return (
    <div className="vehicle-checklist-form" style={{ background: "#fff", padding: "10mm 12mm", fontFamily: "Times New Roman, Times, serif", color: "#000" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, paddingBottom: 8, borderBottom: "2px solid #1a3a5c", marginBottom: 4 }}>
        <img src={panelco3Logo} alt="PANELCO III" style={{ width: 24, height: 24, objectFit: "contain" }} />
        <div>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".5px", lineHeight: 1.15 }}>PANGASINAN III ELECTRIC COOPERATIVE, INC.</div>
          <div style={{ fontSize: 7.5, color: "#334155", marginTop: 1 }}>PANELCO III · Urdaneta City, Pangasinan · CDA Reg. No. 9520 01006918</div>
        </div>
      </div>
      <div style={{ textAlign: "center", fontSize: 13, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", margin: "8px 0 4px 0" }}>Daily Vehicle Inspection Checklist</div>
      <div style={{ textAlign: "center", fontSize: 8, color: "#334155", marginBottom: 10 }}>CDA Reg. No. 9520 01006918</div>

      <div style={{ fontSize: 9, marginBottom: 12 }}>
        <div style={{ display: "flex", gap: "8px 16px", marginBottom: 3 }}>
          <span style={{ fontWeight: 600, whiteSpace: "nowrap" }}>PLATE NO./BODY NO.:</span>
          <input id="plate_no" type="text" value={values["plate_no"] ?? ""} onChange={(e) => handle("plate_no", e.target.value)} style={inp} />
          <span style={{ fontWeight: 600, whiteSpace: "nowrap" }}>DATE AND TIME DISPATCHED:</span>
          <input id="date_time_dispatched" type="text" value={values["date_time_dispatched"] ?? ""} onChange={(e) => handle("date_time_dispatched", e.target.value)} style={inp} />
        </div>
        <div style={{ display: "flex", gap: "8px 16px", marginBottom: 3 }}>
          <span style={{ fontWeight: 600, whiteSpace: "nowrap" }}>DRIVER'S NAME:</span>
          <input id="driver_name" type="text" value={values["driver_name"] ?? ""} onChange={(e) => handle("driver_name", e.target.value)} style={{ ...inp, flex: 1 }} />
          <span style={{ fontWeight: 600, whiteSpace: "nowrap" }}>CELL PHONE NUMBER:</span>
          <input id="cellphone_number" type="text" value={values["cellphone_number"] ?? ""} onChange={(e) => handle("cellphone_number", e.target.value)} style={{ ...inp, flex: 1 }} />
        </div>
        <div style={{ display: "flex", gap: "8px 16px", marginBottom: 3 }}>
          <span style={{ fontWeight: 600, whiteSpace: "nowrap", width: 150 }}>KMAGE:</span>
          <input id="kmage" type="text" value={values["kmage"] ?? ""} onChange={(e) => handle("kmage", e.target.value)} style={{ ...inp, flex: 1 }} />
          <span style={{ fontWeight: 600, whiteSpace: "nowrap", width: 150 }}>TIME DISPATCHED:</span>
          <input id="time_dispatched" type="text" value={values["time_dispatched"] ?? ""} onChange={(e) => handle("time_dispatched", e.target.value)} style={{ ...inp, flex: 1 }} />
        </div>
        <div style={{ display: "flex", gap: "8px 16px", marginBottom: 10 }}>
          <span style={{ fontWeight: 600, whiteSpace: "nowrap", width: 150 }}>CAR WASHED:</span>
          <input id="car_washed" type="text" value={values["car_washed"] ?? ""} onChange={(e) => handle("car_washed", e.target.value)} style={{ ...inp, flex: 1 }} />
          <span style={{ fontWeight: 600, whiteSpace: "nowrap", width: 150 }}>REMARKS:</span>
          <input id="remarks" type="text" value={values["remarks"] ?? ""} onChange={(e) => handle("remarks", e.target.value)} style={{ ...inp, flex: 1 }} />
        </div>
      </div>

      <div style={{ fontSize: 8, lineHeight: 1.25, marginBottom: 10, padding: "0 2px" }}>
        <b>Instruction:</b> Check V if the item is in good/operational condition and X if defective, damaged, missing, or requires attention. Indicate details under Remarks / Defects Noted.
      </div>

      <div style={{ border: "0.6px solid #000" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 8 }}>
          <thead>
            <tr style={{ borderBottom: "1.4px solid #000", background: "#f7f8f4" }}>
              <th style={{ border: "0.6px solid #000", padding: "2px 3px", fontWeight: 700, textAlign: "center", fontSize: 8, width: "4%" }}>#</th>
              <th style={{ border: "0.6px solid #000", padding: "2px 3px", fontWeight: 700, textAlign: "left", fontSize: 8, width: "46%" }}>PARTS AND ACCESSORIES</th>
              <th style={{ border: "0.6px solid #000", padding: "2px 3px", fontWeight: 700, textAlign: "center", fontSize: 8, width: "14%" }}>STATUS (V/X)</th>
              <th style={{ border: "0.6px solid #000", padding: "2px 3px", fontWeight: 700, textAlign: "left", fontSize: 8, width: "36%" }}>REMARKS / DEFECTS NOTED</th>
            </tr>
          </thead>
          <tbody>
            {CHECKLIST_ITEMS.map((item) => (
              <tr key={item.id} style={{ height: 14, borderBottom: "0.6px solid #000" }}>
                <td style={{ border: "0.6px solid #000", padding: "1px 3px", fontSize: 8, fontWeight: 700, textAlign: "center" }}>{item.no ?? ""}</td>
                <td style={{ border: "0.6px solid #000", padding: "1px 3px", fontSize: 7.5 }}>{item.label}</td>
                <td style={{ border: "0.6px solid #000", padding: "1px 3px", textAlign: "center" }}>
                  {item.id === "item_26" ? (
                    <span style={{ fontSize: 8, color: "#666" }}>&nbsp;</span>
                  ) : (
                    <div style={{ display: "flex", gap: 2, justifyContent: "center" }}>
                      <button
                        type="button"
                        className="vc-status-button"
                        onClick={() => handle(item.id + "_status", "V")}
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: "50%",
                          border: values[item.id + "_status"] === "V" ? "1.4px solid #166534" : "0.6px solid #000",
                          fontSize: 10,
                          fontWeight: 800,
                          color: values[item.id + "_status"] === "V" ? "#fff" : "#22c55e",
                          background: values[item.id + "_status"] === "V" ? "#22c55e" : "transparent",
                          cursor: "pointer",
                          padding: 0,
                          outline: "none",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          lineHeight: 1,
                        }}
                      >
                        ✓
                      </button>
                      <button
                        type="button"
                        className="vc-status-button"
                        onClick={() => handle(item.id + "_status", "X")}
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: "50%",
                          border: values[item.id + "_status"] === "X" ? "1.4px solid #991b1b" : "0.6px solid #000",
                          fontSize: 10,
                          fontWeight: 800,
                          color: values[item.id + "_status"] === "X" ? "#fff" : "#ef4444",
                          background: values[item.id + "_status"] === "X" ? "#ef4444" : "transparent",
                          cursor: "pointer",
                          padding: 0,
                          outline: "none",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          lineHeight: 1,
                        }}
                      >
                        X
                      </button>
                    </div>
                  )}
                </td>
                <td style={{ border: "0.6px solid #000", padding: "1px 3px" }}>
                  {item.id === "item_26" ? (
                    <span style={{ fontSize: 8, color: "#666" }}>&nbsp;</span>
                  ) : (
                    <input
                      id={item.id + "_remarks"}
                      type="text"
                      value={values[item.id + "_remarks"] ?? ""}
                      onChange={(e) => handle(item.id + "_remarks", e.target.value)}
                      style={{ width: "100%", border: "none", background: "transparent", fontFamily: "Times New Roman, Times, serif", fontSize: 7.5, padding: "0 2px", outline: "none" }}
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 8 }}>
        <div style={{ width: "48%", display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 7, color: "#334155", textAlign: "center", marginBottom: 3, lineHeight: 1.1, fontWeight: 700 }}>CHECKED:</div>
          <input id="checked_by" type="text" value={values["checked_by"] ?? ""} onChange={(e) => handle("checked_by", e.target.value)} style={{ ...inp, width: "100%" }} />
          <div style={{ fontSize: 7, color: "#334155", textAlign: "center", marginTop: 1, lineHeight: 1.1, fontWeight: 700 }}>Signature over printed name / Designation / Date</div>
        </div>
        <div style={{ width: "48%", display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 7, color: "#334155", textAlign: "center", marginBottom: 3, lineHeight: 1.1, fontWeight: 700 }}>APPROVED:</div>
          <input id="approved_by" type="text" value={values["approved_by"] ?? ""} onChange={(e) => handle("approved_by", e.target.value)} style={{ ...inp, width: "100%" }} />
          <div style={{ fontSize: 7, color: "#334155", textAlign: "center", marginTop: 1, lineHeight: 1.1, fontWeight: 700 }}>Signature over printed name / Designation / Date</div>
        </div>
      </div>

      <div style={{ marginTop: 14, fontSize: 7.5, lineHeight: 1.3, color: "#000" }}>
        <div style={{ fontWeight: 700, fontSize: 8, marginBottom: 2 }}>Note:</div>
        <ol style={{ margin: 0, paddingLeft: 14 }}>
          <li>Please observe cleanliness at all times especially upon returning the vehicle</li>
          <li>For damage incurred an incident report with supporting documents should be completed at the time of the incident regardless of the degree level of damage.</li>
        </ol>
      </div>
    </div>
  );
}
