import { FormEvent, ReactNode, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarCheck2,
  CalendarDays,
  CarFront,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleUserRound,
  ClipboardCheck,
  Clock3,
  Download,
  Eye,
  EyeOff,
  Fuel,
  Gauge,
  KeyRound,
  LayoutDashboard,
  Leaf,
  LogOut,
  MapPin,
  Menu,
  MoreHorizontal,
  Plus,
  Radar,
  Route,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  Users,
  Wrench,
  X,
} from "lucide-react";
import heroImage from "./assets/vista-fleet-hero.png";
import panelco3Logo from "./assets/panelco3-logo.png";

type Role = "Administrator" | "Personnel";
type View = "dashboard" | "availability" | "monitoring" | "management" | "users" | "settings";

const palette = ["#F4BE38", "#EDDA5E", "#71951E", "#587529"];

const vehicles = [
  {
    name: "Toyota HiAce Commuter",
    plate: "SAB 2147",
    type: "Passenger Van",
    status: "Available",
    distance: "48,230 km",
    image: "TH",
  },
  {
    name: "Isuzu D-Max LS",
    plate: "CBN 8342",
    type: "Utility Pickup",
    status: "In Transit",
    distance: "35,894 km",
    image: "ID",
  },
  {
    name: "Toyota Innova",
    plate: "NCP 5271",
    type: "MPV",
    status: "Reserved",
    distance: "51,207 km",
    image: "TI",
  },
  {
    name: "Mitsubishi L300",
    plate: "DGT 1964",
    type: "Utility Van",
    status: "Maintenance",
    distance: "72,510 km",
    image: "ML",
  },
];

const navigation: { id: View; label: string; icon: typeof LayoutDashboard; adminOnly?: boolean }[] =
  [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "availability", label: "Vehicle availability", icon: CalendarCheck2 },
    { id: "monitoring", label: "Vehicle monitoring", icon: Radar },
    { id: "management", label: "Vehicle management", icon: Wrench, adminOnly: true },
    { id: "users", label: "User management", icon: Users, adminOnly: true },
  ];

function Brand({ light = false }: { light?: boolean }) {
  return (
    <div className={`brand ${light ? "brand--light" : ""}`}>
      <span className="brand-mark">
        <img src={panelco3Logo} alt="PANELCO III" />
      </span>
      <span>
        <b>PANELCO III</b>
        <small>VISTA</small>
      </span>
    </div>
  );
}

function Landing({ onLogin }: { onLogin: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <main className="landing">
      <header className="landing-nav">
        <Brand />
        <nav className={menuOpen ? "open" : ""}>
          <a href="#platform" onClick={() => setMenuOpen(false)}>
            Platform
          </a>
          <a href="#capabilities" onClick={() => setMenuOpen(false)}>
            Capabilities
          </a>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            About VISTA
          </a>
          <button className="mobile-login" onClick={onLogin}>
            Login
          </button>
        </nav>
        <button className="nav-login" onClick={onLogin}>
          Login <ArrowUpRight size={15} />
        </button>
        <button
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <section className="hero">
        <img src={heroImage} alt="White utility vehicle on a green provincial road" />
        <div className="hero-overlay" />
        <div className="hero-content">
          <div className="eyebrow">
            <span /> Vehicle intelligence, simplified
          </div>
          <h1>
            Every vehicle.
            <br />
            Every journey.
            <br />
            <em>Clearly managed.</em>
          </h1>
          <p>
            One connected platform for PANELCO III fleet scheduling, availability, and real-time
            trip monitoring.
          </p>
          <div className="hero-actions">
            <button className="button button--primary" onClick={onLogin}>
              Enter VISTA <ArrowRight size={18} />
            </button>
            <a className="text-link" href="#platform">
              Explore the platform <ChevronRight size={16} />
            </a>
          </div>
        </div>
        <div className="hero-status-card">
          <div className="live-pill">
            <span /> Fleet status Â· Live
          </div>
          <div className="status-number">
            24 <small>/ 32 vehicles ready</small>
          </div>
          <div className="status-track">
            <span />
          </div>
          <div className="status-meta">
            <span>75% availability</span>
            <b>Updated now</b>
          </div>
        </div>
        <div className="scroll-cue">
          <span>Scroll to discover</span>
          <i />
        </div>
      </section>

      <section className="intro-section" id="platform">
        <div className="section-kicker">Built for the way your fleet moves</div>
        <div className="intro-grid">
          <h2>
            Less paperwork.
            <br />
            <em>More certainty.</em>
          </h2>
          <p>
            VISTA gives every department a shared, accurate view of the fleetâ€”from the first booking
            request to the moment a vehicle returns.
          </p>
        </div>
        <div className="feature-grid" id="capabilities">
          <article className="feature-card feature-card--gold">
            <span className="feature-index">01</span>
            <CalendarCheck2 size={28} />
            <h3>Schedule with confidence</h3>
            <p>
              See availability instantly, prevent booking conflicts, and prepare trip documents in
              one guided flow.
            </p>
            <span className="feature-arrow">
              <ArrowUpRight />
            </span>
          </article>
          <article className="feature-card feature-card--lime">
            <span className="feature-index">02</span>
            <Radar size={28} />
            <h3>Stay in the know</h3>
            <p>
              Track departures, returns, destinations, and driver status across the entire fleet.
            </p>
            <span className="feature-arrow">
              <ArrowUpRight />
            </span>
          </article>
          <article className="feature-card feature-card--olive" id="about">
            <span className="feature-index">03</span>
            <Gauge size={28} />
            <h3>Make smarter decisions</h3>
            <p>
              Turn daily fleet activity into clear insights for utilization, maintenance, and
              planning.
            </p>
            <span className="feature-arrow">
              <ArrowUpRight />
            </span>
          </article>
        </div>
      </section>

      <footer className="landing-footer">
        <Brand light />
        <p>Vehicle Information & Scheduling Tracking Application</p>
        <button onClick={onLogin}>
          Secure staff access <ArrowRight size={16} />
        </button>
      </footer>
    </main>
  );
}

function Login({ onBack, onSuccess }: { onBack: () => void; onSuccess: (role: Role) => void }) {
  const [role, setRole] = useState<Role>("Administrator");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const valid =
      (role === "Administrator" && username === "123" && password === "12345") ||
      (role === "Personnel" && username === "345" && password === "12345");
    if (!valid) {
      setError(`Use ${role === "Administrator" ? "123" : "345"} / 12345 for this demo.`);
      return;
    }
    onSuccess(role);
  }

  return (
    <main className="login-page">
      <section className="login-visual">
        <img src={heroImage} alt="" />
        <div className="login-visual-overlay" />
        <button className="back-button" onClick={onBack}>
          <ArrowRight size={16} /> Back to overview
        </button>
        <div className="login-quote">
          <Sparkles size={23} />
          <h2>
            Move people.
            <br />
            Power communities.
          </h2>
          <p>A clearer way to coordinate every vehicle in the PANELCO III fleet.</p>
        </div>
        <div className="login-availability">
          <span>
            <CheckCircle2 size={18} /> All systems operational
          </span>
          <b>VISTA 3.0</b>
        </div>
      </section>
      <section className="login-panel">
        <div className="login-panel-inner">
          <Brand />
          <div className="login-heading">
            <span className="section-kicker">Secure access</span>
            <h1>Welcome back</h1>
            <p>Sign in with your PANELCO III account to continue.</p>
          </div>
          <form onSubmit={submit}>
            <label className="field-label">Access role</label>
            <div className="role-switch">
              {(["Administrator", "Personnel"] as Role[]).map((item) => (
                <button
                  type="button"
                  className={role === item ? "active" : ""}
                  onClick={() => {
                    setRole(item);
                    setError("");
                  }}
                  key={item}
                >
                  {item === "Administrator" ? <ShieldCheck size={17} /> : <UserRound size={17} />}
                  {item}
                </button>
              ))}
            </div>
            <label className="field-label" htmlFor="username">
              Username
            </label>
            <div className="input-wrap">
              <CircleUserRound size={18} />
              <input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                autoComplete="username"
              />
            </div>
            <label className="field-label" htmlFor="password">
              Password
            </label>
            <div className="input-wrap">
              <KeyRound size={18} />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Show password"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <div className="form-options">
              <label>
                <input type="checkbox" /> Remember me
              </label>
              <button type="button">Forgot password?</button>
            </div>
            {error && <div className="login-error">{error}</div>}
            <button className="button button--submit" type="submit">
              Sign in to VISTA <ArrowRight size={18} />
            </button>
          </form>
          <p className="secure-note">
            <ShieldCheck size={14} /> Protected internal system Â· Authorized personnel only
          </p>
        </div>
      </section>
    </main>
  );
}

function Dashboard() {
  const [period, setPeriod] = useState("This week");
  return (
    <>
      <section className="metrics-grid">
        <Metric
          title="Total vehicles"
          value="32"
          detail="Across 5 departments"
          icon={<CarFront />}
          tone="dark"
          trend="+2 this month"
        />
        <Metric
          title="Available now"
          value="24"
          detail="75% of total fleet"
          icon={<CheckCircle2 />}
          tone="green"
          trend="+8.4%"
        />
        <Metric
          title="Reserved"
          value="4"
          detail="Next 7 days"
          icon={<CalendarCheck2 />}
          tone="gold"
          trend="3 today"
        />
        <Metric
          title="In transit"
          value="3"
          detail="All trips on schedule"
          icon={<Route />}
          tone="lime"
          trend="Live"
        />
        <Metric
          title="Maintenance"
          value="1"
          detail="Due back tomorrow"
          icon={<Wrench />}
          tone="pale"
          trend="1 pending"
        />
      </section>

      <section className="dashboard-grid">
        <article className="panel utilization-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-eyebrow">Fleet performance</span>
              <h3>Vehicle utilization</h3>
            </div>
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option>This week</option>
              <option>Last 30 days</option>
              <option>This quarter</option>
            </select>
          </div>
          <div className="utilization-summary">
            <b>78.4%</b>
            <span>
              <ArrowUpRight size={14} /> 6.2% vs last week
            </span>
          </div>
          <div className="chart-wrap">
            <svg
              viewBox="0 0 700 210"
              preserveAspectRatio="none"
              aria-label="Vehicle utilization chart"
            >
              <defs>
                <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={palette[2]} stopOpacity=".28" />
                  <stop offset="1" stopColor={palette[2]} stopOpacity=".01" />
                </linearGradient>
              </defs>
              {[30, 80, 130, 180].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2="700"
                  y1={y}
                  y2={y}
                  stroke="#e9ece5"
                  strokeDasharray="4 5"
                />
              ))}
              <path
                d="M0 180 C70 150,85 125,145 136 S235 76,295 100 S390 120,445 70 S540 55,585 76 S650 37,700 43 L700 210 L0 210 Z"
                fill="url(#area)"
              />
              <path
                d="M0 180 C70 150,85 125,145 136 S235 76,295 100 S390 120,445 70 S540 55,585 76 S650 37,700 43"
                fill="none"
                stroke="#71951e"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {[
                ["145", "136"],
                ["295", "100"],
                ["445", "70"],
                ["585", "76"],
                ["700", "43"],
              ].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="5" fill="#fff" stroke="#587529" strokeWidth="3" />
              ))}
            </svg>
            <div className="chart-labels">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>
          </div>
        </article>
        <article className="panel distribution-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-eyebrow">Current snapshot</span>
              <h3>Fleet distribution</h3>
            </div>
            <button className="icon-button">
              <MoreHorizontal />
            </button>
          </div>
          <div className="donut-wrap">
            <div className="donut">
              <div>
                <b>32</b>
                <span>vehicles</span>
              </div>
            </div>
            <div className="legend">
              <div>
                <i style={{ background: "#71951e" }} />
                <span>Available</span>
                <b>24</b>
              </div>
              <div>
                <i style={{ background: "#f4be38" }} />
                <span>Reserved</span>
                <b>4</b>
              </div>
              <div>
                <i style={{ background: "#252d19" }} />
                <span>In transit</span>
                <b>3</b>
              </div>
              <div>
                <i style={{ background: "#d9dfc2" }} />
                <span>Maintenance</span>
                <b>1</b>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section className="dashboard-grid lower-grid">
        <article className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-eyebrow">Today Â· 18 June</span>
              <h3>Vehicle activity</h3>
            </div>
            <button className="link-button">
              View all <ArrowRight size={15} />
            </button>
          </div>
          <div className="activity-list">
            {[
              [
                "Toyota HiAce Commuter",
                "SAB 2147",
                "Head Office â†’ San Miguel District",
                "Departed",
                "08:15 AM",
              ],
              [
                "Isuzu D-Max LS",
                "CBN 8342",
                "Operations â†’ North Substation",
                "In transit",
                "09:40 AM",
              ],
              [
                "Toyota Innova",
                "NCP 5271",
                "Head Office â†’ Cabanatuan City",
                "Scheduled",
                "01:30 PM",
              ],
            ].map((v) => (
              <div className="activity-row" key={v[1]}>
                <span className="vehicle-monogram">
                  {v[0]
                    .split(" ")
                    .map((x) => x[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <div>
                  <b>{v[0]}</b>
                  <small>
                    {v[1]} Â· {v[2]}
                  </small>
                </div>
                <span className={`status status--${v[3].toLowerCase().replace(" ", "-")}`}>
                  {v[3]}
                </span>
                <time>{v[4]}</time>
                <button className="icon-button">
                  <ChevronRight />
                </button>
              </div>
            ))}
          </div>
        </article>
        <article className="panel schedule-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-eyebrow">Coming up</span>
              <h3>Next schedules</h3>
            </div>
            <button className="add-button">
              <Plus size={16} /> New
            </button>
          </div>
          <div className="schedule-list">
            <div>
              <span className="date-block">
                <b>19</b>
                <small>JUN</small>
              </span>
              <p>
                <b>Field inspection</b>
                <small>
                  <MapPin size={13} /> Guimba Service Area
                </small>
              </p>
              <time>7:30 AM</time>
            </div>
            <div>
              <span className="date-block">
                <b>20</b>
                <small>JUN</small>
              </span>
              <p>
                <b>Materials delivery</b>
                <small>
                  <MapPin size={13} /> Talavera Warehouse
                </small>
              </p>
              <time>9:00 AM</time>
            </div>
            <div>
              <span className="date-block">
                <b>21</b>
                <small>JUN</small>
              </span>
              <p>
                <b>Board meeting</b>
                <small>
                  <MapPin size={13} /> Main Office
                </small>
              </p>
              <time>1:00 PM</time>
            </div>
          </div>
        </article>
      </section>
    </>
  );
}

function Metric({
  title,
  value,
  detail,
  icon,
  tone,
  trend,
}: {
  title: string;
  value: string;
  detail: string;
  icon: ReactNode;
  tone: string;
  trend: string;
}) {
  return (
    <article className={`metric metric--${tone}`}>
      <div className="metric-top">
        <span>{icon}</span>
        <small>{trend}</small>
      </div>
      <b>{value}</b>
      <h3>{title}</h3>
      <p>{detail}</p>
    </article>
  );
}

function Availability() {
  const [selected, setSelected] = useState("Toyota HiAce Commuter");
  const [search, setSearch] = useState("");
  const filtered = vehicles.filter(
    (v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.plate.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <div className="wizard-strip">
        {["Select vehicle", "Set schedule", "Trip documents", "Review & print"].map((step, i) => (
          <div className={i === 0 ? "active" : ""} key={step}>
            <span>{i === 0 ? <Check size={15} /> : i + 1}</span>
            <p>
              <small>STEP 0{i + 1}</small>
              <b>{step}</b>
            </p>
          </div>
        ))}
      </div>
      <section className="panel content-panel">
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
              onClick={() => setSelected(v.name)}
              key={v.plate}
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
                <Check size={14} />
              </i>
            </button>
          ))}
        </div>
        <div className="panel-footer">
          <span>
            <b>{selected}</b> selected
          </span>
          <button className="button button--primary">
            Continue to schedule <ArrowRight size={17} />
          </button>
        </div>
      </section>
    </>
  );
}

function Monitoring() {
  return (
    <>
      <section className="monitor-banner">
        <div>
          <span className="live-pill">
            <span /> Live fleet monitoring
          </span>
          <h2>3 vehicles are currently on the road</h2>
          <p>All active trips are operating within their scheduled time.</p>
        </div>
        <div className="monitor-map">
          <i className="route-line" />
          <span style={{ left: "14%", top: "58%" }}>A</span>
          <span style={{ left: "48%", top: "30%" }}>B</span>
          <span style={{ left: "78%", top: "61%" }}>C</span>
        </div>
      </section>
      <section className="panel content-panel">
        <div className="panel-heading">
          <div>
            <span className="panel-eyebrow">Active trips</span>
            <h3>Vehicles on the road</h3>
          </div>
          <div className="toolbar compact">
            <div className="search-field">
              <Search size={16} />
              <input placeholder="Search active trips..." />
            </div>
            <button>
              <SlidersHorizontal size={15} /> Filters
            </button>
          </div>
        </div>
        <div className="monitor-table table">
          <div className="table-head">
            <span>Vehicle / driver</span>
            <span>Destination</span>
            <span>Departed</span>
            <span>Expected return</span>
            <span>Status</span>
            <span />
          </div>
          {[
            [
              "Isuzu D-Max LS",
              "CBN 8342 Â· Roberto Dela Cruz",
              "North Substation",
              "09:40 AM",
              "02:30 PM",
              "In transit",
            ],
            [
              "Toyota HiAce Commuter",
              "SAB 2147 Â· Miguel Santos",
              "San Miguel District",
              "08:15 AM",
              "04:00 PM",
              "On schedule",
            ],
            [
              "Nissan Urvan Premium",
              "VCB 9321 Â· Antonio Reyes",
              "Cabanatuan City",
              "07:20 AM",
              "03:30 PM",
              "Returning",
            ],
          ].map((v) => (
            <div className="table-row" key={v[1]}>
              <span>
                <b>{v[0]}</b>
                <small>{v[1]}</small>
              </span>
              <span>
                <MapPin size={15} />
                {v[2]}
              </span>
              <span>{v[3]}</span>
              <span>{v[4]}</span>
              <span>
                <i className={`status status--${v[5].toLowerCase().replace(" ", "-")}`}>{v[5]}</i>
              </span>
              <button className="icon-button">
                <MoreHorizontal />
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Management() {
  return (
    <section className="panel content-panel">
      <div className="content-title">
        <div>
          <span className="panel-eyebrow">Fleet inventory</span>
          <h2>Vehicle management</h2>
          <p>Manage records, status, and maintenance history.</p>
        </div>
        <button className="button button--primary">
          <Plus size={17} /> Add vehicle
        </button>
      </div>
      <div className="toolbar">
        <div className="search-field">
          <Search size={17} />
          <input placeholder="Search fleet inventory..." />
        </div>
        <button>
          <SlidersHorizontal size={16} /> All statuses <ChevronDown size={14} />
        </button>
        <button>
          <Download size={16} /> Export
        </button>
      </div>
      <div className="management-table table">
        <div className="table-head">
          <span>Vehicle</span>
          <span>Department</span>
          <span>Odometer</span>
          <span>Last service</span>
          <span>Status</span>
          <span />
        </div>
        {vehicles.map((v, i) => (
          <div className="table-row" key={v.plate}>
            <span className="table-vehicle">
              <i>{v.image}</i>
              <p>
                <b>{v.name}</b>
                <small>
                  {v.plate} Â· {v.type}
                </small>
              </p>
            </span>
            <span>{["Operations", "Engineering", "General Services", "Warehouse"][i]}</span>
            <span>{v.distance}</span>
            <span>{["12 Jun 2025", "03 Jun 2025", "28 May 2025", "In progress"][i]}</span>
            <span>
              <i className={`status status--${v.status.toLowerCase().replace(" ", "-")}`}>
                {v.status}
              </i>
            </span>
            <button className="icon-button">
              <MoreHorizontal />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function UserManagement() {
  return (
    <section className="panel content-panel">
      <div className="content-title">
        <div>
          <span className="panel-eyebrow">Access control</span>
          <h2>User management</h2>
          <p>Manage employee accounts and VISTA permissions.</p>
        </div>
        <button className="button button--primary">
          <Plus size={17} /> Add user
        </button>
      </div>
      <div className="user-grid">
        {[
          ["JD", "Janine Dela Cruz", "Fleet Administrator", "Administrator", "Online"],
          ["MS", "Miguel Santos", "Transport Coordinator", "Personnel", "Online"],
          ["AR", "Antonio Reyes", "Company Driver", "Personnel", "Offline"],
          ["RB", "Rosa Bautista", "Operations Supervisor", "Personnel", "Offline"],
        ].map((u, i) => (
          <article className="user-card" key={u[1]}>
            <div className={`avatar avatar-${i}`}>
              {u[0]}
              <i className={u[4].toLowerCase()} />
            </div>
            <button className="icon-button">
              <MoreHorizontal />
            </button>
            <h3>{u[1]}</h3>
            <p>{u[2]}</p>
            <span className={`role-badge ${u[3] === "Administrator" ? "admin" : ""}`}>{u[3]}</span>
            <div>
              <small>Account status</small>
              <b>
                <CheckCircle2 size={14} /> Active
              </b>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function SettingsPage() {
  const [notifications, setNotifications] = useState(true);
  const [reminders, setReminders] = useState(true);
  return (
    <section className="settings-grid">
      <aside className="panel settings-nav">
        <h3>Settings</h3>
        {["My profile", "Notifications", "Security", "System preferences"].map((x, i) => (
          <button className={i === 0 ? "active" : ""} key={x}>
            {[<UserRound />, <Bell />, <ShieldCheck />, <Settings />][i]}
            {x}
            <ChevronRight />
          </button>
        ))}
      </aside>
      <article className="panel settings-panel">
        <div className="content-title">
          <div>
            <span className="panel-eyebrow">Account</span>
            <h2>Profile preferences</h2>
            <p>Manage your personal information and notification settings.</p>
          </div>
        </div>
        <div className="profile-header">
          <span className="profile-avatar">JD</span>
          <div>
            <h3>Janine Dela Cruz</h3>
            <p>Fleet Administrator Â· General Services</p>
            <button>Change photo</button>
          </div>
        </div>
        <div className="form-grid">
          <label>
            Full name
            <input defaultValue="Janine Dela Cruz" />
          </label>
          <label>
            Employee ID
            <input defaultValue="P3-00218" />
          </label>
          <label>
            Email address
            <input defaultValue="janine.delacruz@panelco3.org" />
          </label>
          <label>
            Department
            <input defaultValue="General Services" />
          </label>
        </div>
        <div className="preference-row">
          <span>
            <b>Email notifications</b>
            <small>Receive trip and booking updates by email.</small>
          </span>
          <button
            className={`toggle ${notifications ? "on" : ""}`}
            onClick={() => setNotifications(!notifications)}
          >
            <i />
          </button>
        </div>
        <div className="preference-row">
          <span>
            <b>Maintenance reminders</b>
            <small>Receive alerts before scheduled maintenance.</small>
          </span>
          <button
            className={`toggle ${reminders ? "on" : ""}`}
            onClick={() => setReminders(!reminders)}
          >
            <i />
          </button>
        </div>
        <div className="settings-actions">
          <button>Cancel</button>
          <button className="button button--primary">Save changes</button>
        </div>
      </article>
    </section>
  );
}

const viewTitles: Record<View, [string, string]> = {
  dashboard: ["Good morning, Janine", "Hereâ€™s whatâ€™s happening with your fleet today."],
  availability: ["Vehicle availability", "Schedule the right vehicle for your next trip."],
  monitoring: ["Vehicle monitoring", "Track active trips and vehicle movements."],
  management: ["Vehicle management", "Keep every fleet record accurate and up to date."],
  users: ["User management", "Manage staff accounts and access permissions."],
  settings: ["Settings", "Personalize your VISTA experience."],
};

function AppShell({ role, onLogout }: { role: Role; onLogout: () => void }) {
  const [view, setView] = useState<View>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const allowedNav = useMemo(
    () => navigation.filter((n) => role === "Administrator" || !n.adminOnly),
    [role],
  );
  const title = viewTitles[view];
  const changeView = (id: View) => {
    setView(id);
    setSidebarOpen(false);
  };

  return (
    <main className="app-shell">
      {sidebarOpen && (
        <button
          className="sidebar-scrim"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <Brand light />
          <button onClick={() => setSidebarOpen(false)}>
            <X />
          </button>
        </div>
        <div className="sidebar-fleet">
          <span>
            <Leaf size={17} />
          </span>
          <p>
            <small>Current fleet</small>
            <b>32 active vehicles</b>
          </p>
          <i>Live</i>
        </div>
        <nav>
          <small className="nav-label">WORKSPACE</small>
          {allowedNav.map((item) => (
            <button
              className={view === item.id ? "active" : ""}
              onClick={() => changeView(item.id)}
              key={item.id}
            >
              <item.icon />
              <span>{item.label}</span>
              {item.id === "monitoring" && <i>3</i>}
            </button>
          ))}
          <small className="nav-label nav-label--account">ACCOUNT</small>
          <button
            className={view === "settings" ? "active" : ""}
            onClick={() => changeView("settings")}
          >
            <Settings />
            <span>Settings</span>
          </button>
        </nav>
        <div className="sidebar-card">
          <Sparkles size={19} />
          <b>VISTA Smart Assist</b>
          <p>Need help scheduling a vehicle?</p>
          <button onClick={() => changeView("availability")}>
            Start a booking <ArrowRight size={14} />
          </button>
        </div>
        <button className="sidebar-logout" onClick={onLogout}>
          <LogOut />
          <span>Sign out</span>
        </button>
      </aside>
      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setSidebarOpen(true)}>
            <Menu />
          </button>
          <div className="page-title">
            <span>VISTA / {view === "dashboard" ? "Overview" : title[0]}</span>
            <h1>{title[0]}</h1>
            <p>{title[1]}</p>
          </div>
          <div className="topbar-actions">
            <div className="global-search">
              <Search size={17} />
              <input placeholder="Search anything..." />
              <kbd>âŒ˜ K</kbd>
            </div>
            <div className="menu-anchor">
              <button
                className="top-icon"
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setProfileOpen(false);
                }}
              >
                <Bell />
                <i />
              </button>
              {notificationsOpen && (
                <div className="dropdown notification-dropdown">
                  <div>
                    <b>Notifications</b>
                    <button>Mark all read</button>
                  </div>
                  <p>
                    <span>
                      <CalendarCheck2 />
                    </span>
                    <b>
                      New booking request<small>Engineering Â· 4 minutes ago</small>
                    </b>
                  </p>
                  <p>
                    <span>
                      <Wrench />
                    </span>
                    <b>
                      Maintenance due soon<small>Isuzu D-Max Â· Tomorrow</small>
                    </b>
                  </p>
                </div>
              )}
            </div>
            <div className="menu-anchor">
              <button
                className="profile-button"
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotificationsOpen(false);
                }}
              >
                <span>JD</span>
                <p>
                  <b>Janine Dela Cruz</b>
                  <small>{role}</small>
                </p>
                <ChevronDown />
              </button>
              {profileOpen && (
                <div className="dropdown profile-dropdown">
                  <button onClick={() => changeView("settings")}>
                    <UserRound /> My profile
                  </button>
                  <button onClick={onLogout}>
                    <LogOut /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="page-content">
          {view === "dashboard" && <Dashboard />}
          {view === "availability" && <Availability />}
          {view === "monitoring" && <Monitoring />}
          {view === "management" && <Management />}
          {view === "users" && <UserManagement />}
          {view === "settings" && <SettingsPage />}
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const [screen, setScreen] = useState<"landing" | "login" | "app">("landing");
  const [role, setRole] = useState<Role>("Administrator");
  if (screen === "landing") return <Landing onLogin={() => setScreen("login")} />;
  if (screen === "login")
    return (
      <Login
        onBack={() => setScreen("landing")}
        onSuccess={(nextRole) => {
          setRole(nextRole);
          setScreen("app");
        }}
      />
    );
  return <AppShell role={role} onLogout={() => setScreen("landing")} />;
}
