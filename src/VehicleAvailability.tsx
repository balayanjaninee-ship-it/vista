import { useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Fuel,
  Gauge,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import TripTicketForm from "./TripTicketForm";

const vehicles = [
  {
    name: "Toyota Hilux",
    plate: "NBO 4831",
    type: "Pickup Truck",
    status: "Available",
    distance: "—",
    image: "TH",
  },
  {
    name: "Toyota Hiace",
    plate: "NCR 7218",
    type: "Passenger Van",
    status: "Reserved",
    distance: "—",
    image: "TH",
  },
  {
    name: "Mitsubishi Montero",
    plate: "NIA 3056",
    type: "SUV",
    status: "Currently In Use",
    distance: "—",
    image: "MM",
  },
];

export default function VehicleAvailability() {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [departureDate, setDepartureDate] = useState<number | null>(null);
  const [returnDate, setReturnDate] = useState<number | null>(null);
  const [departureTime, setDepartureTime] = useState("07:30");
  const [returnTime, setReturnTime] = useState("17:00");
  const [editing, setEditing] = useState<"departure" | "return" | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [search, setSearch] = useState("");
  const filtered = vehicles.filter(
    (v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.plate.toLowerCase().includes(search.toLowerCase()),
  );

  const selectVehicle = (name: string, status: string) => {
    if (status !== "Available") return;
    setSelected(name);
    setStep(1);
  };

  return (
    <>
      <div className="wizard-strip">
        {["Select vehicle", "Set schedule", "Trip documents", "Review & print"].map((s, i) => (
          <div className={i === step ? "active" : i < step ? "done" : ""} key={s}>
            <span>{i < step ? <Check size={15} /> : i + 1}</span>
            <p>
              <small>STEP 0{i + 1}</small>
              <b>{s}</b>
            </p>
          </div>
        ))}
      </div>

      {step === 0 && (
        <section className="panel content-panel fade-in">
          <div className="content-title">
            <div>
              <span className="panel-eyebrow">Step 1 of 4</span>
              <h2>Choose a vehicle</h2>
              <p>Find the right available vehicle for your upcoming trip.</p>
            </div>
            <div className="availability-count">
              <CheckCircle2 />
              <span>
                <b>24 vehicles</b>
                <small>available today</small>
              </span>
            </div>
          </div>
          <div className="toolbar">
            <div className="search-field">
              <Search size={17} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vehicle or plate number..."
              />
            </div>
            <button>
              <SlidersHorizontal size={16} /> All departments <ChevronDown size={14} />
            </button>
            <button>
              Vehicle type <ChevronDown size={14} />
            </button>
          </div>
          <div className="vehicle-cards">
            {filtered.map((v) => (
              <button
                className={`vehicle-card ${selected === v.name ? "selected" : ""}`}
                onClick={() => selectVehicle(v.name, v.status)}
                key={v.plate}
                disabled={v.status !== "Available"}
              >
                <div className="vehicle-card-visual">
                  <span>{v.image}</span>
                  <i className={`status status--${v.status.toLowerCase().replace(" ", "-")}`}>
                    {v.status}
                  </i>
                </div>
                <div className="vehicle-card-info">
                  <span>{v.type}</span>
                  <h3>{v.name}</h3>
                  <p>{v.plate}</p>
                  <div>
                    <small>
                      <Gauge size={14} /> {v.distance}
                    </small>
                    <small>
                      <Fuel size={14} /> Diesel
                    </small>
                  </div>
                </div>
                <i className="selection-check">
                  {selected === v.name ? <Check size={14} /> : null}
                </i>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="panel content-panel fade-in">
          <div className="content-title">
            <div>
              <span className="panel-eyebrow">Step 2 of 4</span>
              <h2>Set schedule</h2>
              <p>
                Schedule your trip for <b>{selected}</b>.
              </p>
            </div>
          </div>
          <div className="mini-calendar" style={{ marginBottom: 16 }}>
            <div className="calendar-head">
              <div>
                <strong>June 2025</strong>
                <span>Vehicle availability</span>
              </div>
              <div className="calendar-legend">
                <span><i className="available" /> Available</span>
                <span><i className="reserved" /> Reserved</span>
                <span><i className="maintenance" /> Under maintenance</span>
                <span><i className="unavailable" /> Unavailable</span>
              </div>
            </div>
            <div className="calendar-grid weekday">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>
            <div className="calendar-grid">
              {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
                const isReserved = [12, 13, 20].includes(d);
                const isMaintenance = [7, 8].includes(d);
                const isUnavailable = [14, 15, 21, 22, 28, 29].includes(d);
                const isAvailable = !isReserved && !isMaintenance && !isUnavailable;
                const isSelected = selectedDate === d;
                const isDeparture = departureDate === d;
                const isReturn = returnDate === d;
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => {
                      if (!isAvailable) return;
                      if (editing === "departure") {
                        setDepartureDate(d);
                        setEditing(null);
                      } else if (editing === "return") {
                        setReturnDate(d);
                        setEditing(null);
                      } else if (departureDate === null) {
                        setDepartureDate(d);
                      } else if (returnDate === null) {
                        setReturnDate(d);
                      } else {
                        setDepartureDate(d);
                        setReturnDate(null);
                      }
                      setSelectedDate(d);
                    }}
                    className={`${isReserved ? "booked" : ""} ${isMaintenance ? "maintenance" : ""} ${isUnavailable ? "off" : ""} ${isDeparture ? "departure-date" : ""} ${isReturn ? "return-date" : ""}`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
            {selectedDate && (
              <p style={{ marginTop: 10, fontSize: 11, color: "var(--olive)", fontWeight: 700 }}>
                Selected available date: June {selectedDate}, 2025
              </p>
            )}
          </div>
          <div style={{ display: "flex", gap: 16, marginBottom: 12, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 140 }}>
              <small style={{ fontSize: 9, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 1 }}>Departure date</small>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)", marginTop: 2 }}>
                {departureDate ? `June ${departureDate}, 2025` : "Select a date on the calendar"}
              </div>
              <button type="button" onClick={() => setEditing("departure")} style={{ fontSize: 9, color: "var(--olive)", background: "none", border: "none", padding: 0, marginTop: 2, cursor: "pointer", fontWeight: 700 }}>
                Edit
              </button>
            </div>
            <div style={{ flex: 1, minWidth: 140 }}>
              <small style={{ fontSize: 9, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 1 }}>Expected return date</small>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)", marginTop: 2 }}>
                {returnDate ? `June ${returnDate}, 2025` : "Select a second date"}
              </div>
              <button type="button" onClick={() => setEditing("return")} style={{ fontSize: 9, color: "var(--olive)", background: "none", border: "none", padding: 0, marginTop: 2, cursor: "pointer", fontWeight: 700 }}>
                Edit
              </button>
            </div>
          </div>
          {editing && (
            <p style={{ fontSize: 10, color: "var(--olive)", fontWeight: 700, marginBottom: 8 }}>
              Click an available date to set the {editing === "departure" ? "departure" : "expected return"} date.
            </p>
          )}
          <button type="button" onClick={() => { setDepartureDate(null); setReturnDate(null); setEditing(null); }} style={{ fontSize: 9, color: "#991b1b", background: "none", border: "none", padding: 0, marginBottom: 12, cursor: "pointer", fontWeight: 700 }}>
            Reset dates
          </button>
          <div className="form-grid" style={{ marginBottom: 16 }}>
            <label>
              Departure time
              <input type="time" value={departureTime} onChange={(e) => setDepartureTime(e.target.value)} />
            </label>
            <label>
              Expected return time
              <input type="time" value={returnTime} onChange={(e) => setReturnTime(e.target.value)} />
            </label>
          </div>
          <div className="panel-footer">
            <button className="button" onClick={() => setStep(0)}>
              Back
            </button>
            <button className="button button--primary" onClick={() => setConfirmOpen(true)}>
              Continue to documents <ArrowRight size={17} />
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="panel content-panel fade-in">
          <div className="content-title">
            <div>
              <span className="panel-eyebrow">Step 3 of 4</span>
              <h2>Trip documents</h2>
              <p>Prepare, preview, and print the Daily Driver's Trip Ticket.</p>
            </div>
          </div>
          <TripTicketForm defaults={{ vehicle: selected ?? "" }} />
          <div className="panel-footer" style={{ marginTop: 16 }}>
            <button className="button" onClick={() => setStep(1)}>
              Back
            </button>
            <button className="button button--primary" onClick={() => setStep(3)}>
              Review & print <ArrowRight size={17} />
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="panel content-panel fade-in">
          <div className="content-title">
            <div>
              <span className="panel-eyebrow">Step 4 of 4</span>
              <h2>Review & print</h2>
              <p>Confirm the reservation for <b>{selected}</b>.</p>
            </div>
          </div>
          <div className="panel-footer">
            <button className="button" onClick={() => setStep(2)}>
              Back
            </button>
            <button className="button button--primary">
              Submit & create record <ArrowRight size={17} />
            </button>
          </div>
        </section>
      )}
      {confirmOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.4)",
            display: "grid",
            placeItems: "center",
            zIndex: 100,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 24,
              maxWidth: 400,
              width: "90%",
            }}
          >
            <h3 style={{ fontSize: 16, marginBottom: 8 }}>Confirm dates</h3>
            <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>
              Are you sure with the selected dates and times? Departure:{" "}
              {departureDate ? `June ${departureDate}, 2025 at ${departureTime}` : "not set"} · Expected
              return: {returnDate ? `June ${returnDate}, 2025 at ${returnTime}` : "not set"}.
            </p>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button className="button" onClick={() => setConfirmOpen(false)}>
                No
              </button>
              <button
                className="button button--primary"
                onClick={() => {
                  setConfirmOpen(false);
                  setStep(2);
                }}
              >
                Yes, continue
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
