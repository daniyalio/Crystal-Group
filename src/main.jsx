import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import {
  ArrowRight,
  Brain,
  Check,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Search,
  Sparkles,
} from "lucide-react";
import "./styles.css";

const employees = [
  {
    id: "emily",
    name: "Emily Carter",
    initials: "EC",
    role: "Product Designer",
    color: "lavender",
  },
  {
    id: "james",
    name: "James Wilson",
    initials: "JW",
    role: "Software Engineer",
    color: "blue",
  },
  {
    id: "sophia",
    name: "Sophia Patel",
    initials: "SP",
    role: "Customer Success",
    color: "peach",
  },
  {
    id: "liam",
    name: "Liam Thompson",
    initials: "LT",
    role: "Marketing Specialist",
    color: "mint",
  },
  {
    id: "noah",
    name: "Noah Williams",
    initials: "NW",
    role: "Sales Executive",
    color: "yellow",
  },
  {
    id: "olivia",
    name: "Olivia Brown",
    initials: "OB",
    role: "Project Manager",
    color: "lavender",
  },
  {
    id: "ethan",
    name: "Ethan Davis",
    initials: "ED",
    role: "Data Analyst",
    color: "blue",
  },
  {
    id: "ava",
    name: "Ava Miller",
    initials: "AM",
    role: "Content Strategist",
    color: "peach",
  },
  {
    id: "mason",
    name: "Mason Anderson",
    initials: "MA",
    role: "QA Engineer",
    color: "mint",
  },
  {
    id: "isabella",
    name: "Isabella Thomas",
    initials: "IT",
    role: "Account Executive",
    color: "yellow",
  },
  {
    id: "lucas",
    name: "Lucas Jackson",
    initials: "LJ",
    role: "Frontend Developer",
    color: "lavender",
  },
  {
    id: "mia",
    name: "Mia White",
    initials: "MW",
    role: "UX Researcher",
    color: "blue",
  },
  {
    id: "logan",
    name: "Logan Harris",
    initials: "LH",
    role: "Operations Specialist",
    color: "peach",
  },
  {
    id: "amelia",
    name: "Amelia Martin",
    initials: "AM",
    role: "People Coordinator",
    color: "mint",
  },
  {
    id: "henry",
    name: "Henry Thompson",
    initials: "HT",
    role: "Backend Developer",
    color: "yellow",
  },
  {
    id: "harper",
    name: "Harper Garcia",
    initials: "HG",
    role: "Brand Designer",
    color: "lavender",
  },
  {
    id: "benjamin",
    name: "Benjamin Martinez",
    initials: "BM",
    role: "Finance Analyst",
    color: "blue",
  },
  {
    id: "evelyn",
    name: "Evelyn Robinson",
    initials: "ER",
    role: "Support Specialist",
    color: "peach",
  },
  {
    id: "daniel",
    name: "Daniel Clark",
    initials: "DC",
    role: "Product Manager",
    color: "mint",
  },
];
const users = [
  {
    id: "manager",
    name: "Maya Rodriguez",
    email: "maya@crystal.group",
    password: "crystal123",
    initials: "MR",
    role: "manager",
  },
  ...employees.map((e) => ({
    ...e,
    email: `${e.id}@crystal.group`,
    password: "crystal123",
    role: "employee",
  })),
];
const ACCOUNT_ROSTER_VERSION = "20-employees-v1";
const seedReviews = [
  {
    id: "seed-1",
    employee_id: "emily",
    employee_name: "Emily Carter",
    review_month: "2025-02-01",
    output_quality: 5,
    attendance: 4,
    teamwork: 5,
    comment:
      "Excellent work on the onboarding refresh. Your thoughtful craft and proactive collaboration made the launch feel effortless.",
    created_at: "2025-02-28T10:00:00Z",
  },
  {
    id: "seed-2",
    employee_id: "emily",
    employee_name: "Emily Carter",
    review_month: "2025-01-01",
    output_quality: 4,
    attendance: 5,
    teamwork: 4,
    comment:
      "A strong start to the year. Keep sharing your design rationale early so the team can move even faster together.",
    created_at: "2025-01-31T10:00:00Z",
  },
  {
    id: "seed-3",
    employee_id: "james",
    employee_name: "James Wilson",
    review_month: "2025-02-01",
    output_quality: 5,
    attendance: 5,
    teamwork: 4,
    comment:
      "Reliable delivery and excellent debugging instincts this month. Your incident write-up was especially useful for the whole team.",
    created_at: "2025-02-28T10:00:00Z",
  },
];

const supabase =
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
    ? createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_ANON_KEY,
      )
    : null;

function average(review) {
  return (
    (review.output_quality + review.attendance + review.teamwork) /
    3
  ).toFixed(1);
}
function monthLabel(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}
function initials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

function App() {
  const [user, setUser] = useState(null);
  const [accounts, setAccounts] = useState(() => {
    const saved = localStorage.getItem("crystal-accounts");
    const savedVersion = localStorage.getItem("crystal-accounts-version");
    if (saved && savedVersion === ACCOUNT_ROSTER_VERSION)
      return JSON.parse(saved);
    localStorage.setItem("crystal-accounts-version", ACCOUNT_ROSTER_VERSION);
    localStorage.setItem("crystal-accounts", JSON.stringify(users));
    return users;
  });
  const [reviews, setReviews] = useState(seedReviews);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("crystal-reviews");
    if (saved) setReviews(JSON.parse(saved));
    if (supabase)
      supabase
        .from("reviews")
        .select("*")
        .order("review_month", { ascending: false })
        .then(({ data }) => {
          if (data?.length) setReviews(data);
        });
  }, []);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  function addEmployee(account) {
    setAccounts((current) => {
      const next = [...current, account];
      localStorage.setItem("crystal-accounts-version", ACCOUNT_ROSTER_VERSION);
      localStorage.setItem("crystal-accounts", JSON.stringify(next));
      return next;
    });
  }
  function removeEmployee(employeeId) {
    if (employeeId === "emily") {
      setToast("Emily's demo account cannot be removed");
      return;
    }
    setAccounts((current) => {
      const next = current.filter((account) => account.id !== employeeId);
      localStorage.setItem("crystal-accounts-version", ACCOUNT_ROSTER_VERSION);
      localStorage.setItem("crystal-accounts", JSON.stringify(next));
      return next;
    });
    setToast("Employee removed from the active team");
  }

  async function submitReview(review) {
    setLoading(true);
    const payload = {
      ...review,
      employee_name: accounts.find((e) => e.id === review.employee_id)?.name,
    };
    let saved = {
      ...payload,
      id: crypto.randomUUID?.() || String(Date.now()),
      created_at: new Date().toISOString(),
    };
    if (!supabase) {
      setToast(
        "Supabase is not configured. Add the VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.",
      );
      setLoading(false);
      return;
    }
    if (supabase) {
      const { data, error } = await supabase
        .from("reviews")
        .upsert(payload, { onConflict: "employee_id,review_month" })
        .select()
        .single();
      if (error) {
        setToast(`Could not save to Supabase: ${error.message}`);
        setLoading(false);
        return;
      }
      saved = data;
    }
    setReviews((current) => {
      const next = [
        saved,
        ...current.filter(
          (r) =>
            !(
              r.employee_id === saved.employee_id &&
              r.review_month === saved.review_month
            ),
        ),
      ];
      localStorage.setItem("crystal-reviews", JSON.stringify(next));
      return next;
    });
    setLoading(false);
    setToast("Monthly check-in saved");
  }

  if (!user) return <Login accounts={accounts} onLogin={setUser} />;
  const profile = accounts.find((account) => account.id === user.id) || user;
  const team = accounts
    .filter((account) => account.role === "employee")
    .filter((account) =>
      `${account.name} ${account.role}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  return (
    <div className="app-shell">
      <Sidebar user={user} />
      <div className="main-area">
        <Header
          user={profile}
          onLogout={() => setUser(null)}
          onSearch={setSearch}
        />
        <main className="page">
          {user.role === "manager" ? (
            <ManagerDashboardWithAdd
              reviews={reviews}
              onSubmit={submitReview}
              loading={loading}
              team={team}
              search={search}
              onAddEmployee={addEmployee}
              onRemoveEmployee={removeEmployee}
            />
          ) : (
            <EmployeeDashboard
              employee={profile}
              reviews={reviews.filter((r) => r.employee_id === user.id)}
            />
          )}
        </main>
      </div>
      {toast && (
        <div className="toast">
          <Check size={16} /> {toast}
        </div>
      )}
    </div>
  );
}

function Login({ accounts, onLogin }) {
  const [role, setRole] = useState("employee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const demoEmail =
    role === "manager" ? "maya@crystal.group" : "emily@crystal.group";
  function submit(e) {
    e.preventDefault();
    const match = accounts.find(
      (account) =>
        account.email?.toLowerCase() === email.toLowerCase() &&
        account.role === role &&
        account.password === password,
    );
    if (match) onLogin(match);
    else setError(`Use ${demoEmail} with password crystal123`);
  }
  return (
    <div className="login-page">
      <div className="login-panel">
        <div className="brand">
          <span className="brand-dot" /> crystal <span>check-ins</span>
        </div>
        <div className="login-card">
          <div className="login-tabs">
            <button
              type="button"
              className={role === "employee" ? "active" : ""}
              onClick={() => {
                setRole("employee");
                setError("");
              }}
            >
              Employee Login
            </button>
            <button
              type="button"
              className={role === "manager" ? "active" : ""}
              onClick={() => {
                setRole("manager");
                setError("");
              }}
            >
              Manager Login
            </button>
          </div>
          <p className="eyebrow login-eyebrow">
            {role === "manager" ? "MANAGER ACCESS" : "EMPLOYEE ACCESS"}
          </p>
          <h2>{role === "manager" ? "Manager login" : "Employee login"}</h2>
          <p className="muted">Use your assigned Crystal Group account.</p>
          <form className="login-form" onSubmit={submit}>
            <input
              aria-label="Email"
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              aria-label="Password"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button className="login-submit">
              Login as {role === "manager" ? "Manager" : "Employee"}{" "}
              <ArrowRight size={17} />
            </button>
          </form>
          {error && <p className="login-error">{error}</p>}
          <div className="demo-accounts">
            <strong>
              <span>i</span> Demo accounts
            </strong>
            <div>
              <small>Manager</small>
              <b>maya@crystal.group</b>
              <code>crystal123</code>
            </div>
            <div>
              <small>Employee</small>
              <b>emily@crystal.group</b>
              <code>crystal123</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Sidebar({ user }) {
  const isManager = user.role === "manager";
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div>
          <strong>CRYSTAL</strong>
          <small>PERFORMANCE HUB</small>
        </div>
      </div>
      <nav>
        <p className="nav-label">WORKSPACE</p>
        <div className="nav-link active">
          <LayoutDashboard size={18} /> Overview
        </div>
      </nav>
      <div className="sidebar-user">
        <span className="avatar avatar-violet">{initials(user.name)}</span>
        <div>
          <strong>{user.name}</strong>
          <small>{isManager ? "Manager" : "Employee"}</small>
        </div>
        <button
          onClick={() =>
            window.dispatchEvent(new CustomEvent("crystal-logout"))
          }
          aria-label="Log out"
        >
          <LogOut size={17} />
        </button>
      </div>
    </aside>
  );
}

function Header({ user, onLogout, onSearch }) {
  useEffect(() => {
    const handler = () => onLogout();
    window.addEventListener("crystal-logout", handler);
    return () => window.removeEventListener("crystal-logout", handler);
  }, [onLogout]);
  return (
    <header className="topbar">
      <label className="search-box">
        <Search size={19} />
        <input
          aria-label="Search"
          placeholder="Search check-ins, people..."
          onChange={(event) => onSearch(event.target.value)}
        />
      </label>
      <div className="top-actions">
        <span className="workspace-pill">
          {new Date()
            .toLocaleDateString("en-US", { month: "long", year: "numeric" })
            .toUpperCase()}
        </span>
        <div className="user-menu">
          <span className="avatar avatar-violet">{initials(user.name)}</span>
          <span>{user.name}</span>
        </div>
      </div>
    </header>
  );
}

function ManagerDashboardWithAdd(props) {
  const [show, setShow] = useState(false);
  const [removeId, setRemoveId] = useState(props.team[0]?.id || "");
  useEffect(() => {
    if (!props.team.some((person) => person.id === removeId))
      setRemoveId(props.team[0]?.id || "");
  }, [props.team, removeId]);
  function selectEmployee(id) {
    setRemoveId(id);
  }
  function remove() {
    const employee = props.team.find((person) => person.id === removeId);
    if (
      employee &&
      window.confirm(
        `Remove ${employee.name} from the active team? Their previous reviews will be kept.`,
      )
    )
      props.onRemoveEmployee(employee.id);
  }
  return (
    <>
      <div className="manager-add-bar">
        <button className="secondary-button" onClick={() => setShow(true)}>
          + Add employee
        </button>
        <select
          value={removeId}
          onChange={(event) => setRemoveId(event.target.value)}
          aria-label="Employee to remove"
        >
          {props.team.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </select>
        <button className="remove-button" onClick={remove}>
          Remove employee
        </button>
      </div>
      <ManagerDashboard {...props} onSelectEmployee={selectEmployee} />
      {show && (
        <EmployeeModal
          onClose={() => setShow(false)}
          onCreate={(account) => {
            props.onAddEmployee(account);
            setShow(false);
          }}
        />
      )}
    </>
  );
}

function EmployeeModal({ onClose, onCreate }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("crystal123");
  function submit(e) {
    e.preventDefault();
    onCreate({
      id: `employee-${Date.now()}`,
      name,
      email,
      password,
      initials: initials(name),
      role: "employee",
      color: "blue",
    });
  }
  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <button className="modal-close" onClick={onClose}>
          ×
        </button>
        <p className="eyebrow">TEAM ROSTER</p>
        <h2>Add an employee</h2>
        <p className="muted">
          Create a simple demo login and add this person to the review list.
        </p>
        <form onSubmit={submit} className="modal-form">
          <label>
            Full name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jordan Lee"
              required
            />
          </label>
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jordan@crystal.group"
              required
            />
          </label>
          <label>
            Temporary password
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <button className="login-submit">
            Add employee <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}

function ManagerDashboard({
  reviews,
  onSubmit,
  loading,
  team,
  search,
  onRemoveEmployee,
  onSelectEmployee,
}) {
  const [selected, setSelected] = useState(team[0] || employees[0]);
  const [form, setForm] = useState({
    output_quality: 0,
    attendance: 0,
    teamwork: 0,
    comment: "",
  });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiText, setAiText] = useState("");
  const employeeReviews = reviews.filter((r) => r.employee_id === selected.id);
  const latest = employeeReviews[0];
  const visibleTeam = team.filter((person) =>
    `${person.name} ${person.role}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  useEffect(() => {
    if (!team.some((person) => person.id === selected.id))
      setSelected(team[0] || employees[0]);
  }, [team]);
  function change(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }
  async function getSuggestion() {
    setAiLoading(true);
    setAiText("");
    const result = await coachFeedback(selected, form);
    setAiText(result);
    setAiLoading(false);
  }
  function submit(e) {
    e.preventDefault();
    if (
      !form.output_quality ||
      !form.attendance ||
      !form.teamwork ||
      !form.comment.trim()
    )
      return;
    onSubmit({
      employee_id: selected.id,
      review_month: new Date().toISOString().slice(0, 7) + "-01",
      ...form,
    });
    setForm({ output_quality: 0, attendance: 0, teamwork: 0, comment: "" });
    setAiText("");
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">MANAGER VIEW</p>
          <h1>Monthly check-ins</h1>
          <p className="muted">Keep feedback timely, specific, and human.</p>
        </div>
        <div className="heading-stat">
          <span className="stat-number">{team.length}</span>
          <span>
            team members
            <br />
            to check in
          </span>
        </div>
      </div>
      <div className="manager-layout">
        <aside className="team-list">
          <div className="list-heading">
            <h3>Your team</h3>
            <span>{team.length}</span>
          </div>
          {team.map((person) => {
            const last = reviews.find((r) => r.employee_id === person.id);
            return (
              <button
                className={`team-row ${selected.id === person.id ? "selected" : ""}`}
                key={person.id}
                onClick={() => {
                  setSelected(person);
                  onSelectEmployee?.(person.id);
                  setAiText("");
                }}
              >
                <span className={`avatar avatar-${person.color || "blue"}`}>
                  {person.initials}
                </span>
                <span className="team-details">
                  <strong>{person.name}</strong>
                  <small>{person.role}</small>
                </span>
                <span className="team-score">{last ? average(last) : "—"}</span>
              </button>
            );
          })}
        </aside>
        <section className="review-panel">
          <div className="review-person">
            <span className={`avatar avatar-${selected.color || "blue"}`}>
              {selected.initials}
            </span>
            <div>
              <h2>{selected.name}</h2>
              <p className="muted">
                {selected.role} <span className="dot-separator">·</span>{" "}
                {employeeReviews.length
                  ? `${employeeReviews.length} check-ins recorded`
                  : "No check-ins yet"}
              </p>
            </div>
            <span className="current-month">
              {monthLabel(new Date().toISOString().slice(0, 7) + "-01")}
            </span>
          </div>
          <form onSubmit={submit}>
            <div className="score-grid">
              {[
                [
                  "output_quality",
                  "Output quality",
                  "Craft, accuracy, and impact",
                ],
                ["attendance", "Attendance", "Reliability and presence"],
                ["teamwork", "Teamwork", "Collaboration and support"],
              ].map(([key, label, desc]) => (
                <div className="score-card" key={key}>
                  <div>
                    <strong>{label}</strong>
                    <small>{desc}</small>
                  </div>
                  <div className="score-buttons">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        type="button"
                        className={form[key] === n ? "active" : ""}
                        key={n}
                        onClick={() => change(key, n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="comment-header">
              <label htmlFor="comment">Manager feedback</label>
              <span>{form.comment.length}/500</span>
            </div>
            <textarea
              id="comment"
              maxLength="500"
              value={form.comment}
              onChange={(e) => change("comment", e.target.value)}
              placeholder="What stood out this month? Add a specific observation or a useful next step..."
            />
            <div className="ai-coach">
              <div className="ai-title">
                <span className="ai-icon">
                  <Brain size={16} />
                </span>
                <div>
                  <strong>Feedback coach</strong>
                  <small>Turn your notes into clear, actionable feedback</small>
                </div>
              </div>
              <button
                type="button"
                className="ai-button"
                onClick={getSuggestion}
                disabled={aiLoading || !form.comment.trim()}
              >
                {aiLoading ? (
                  "Thinking..."
                ) : (
                  <>
                    <Sparkles size={15} /> Improve my draft
                  </>
                )}
              </button>
              {aiText && (
                <div className="ai-result">
                  <MessageSquare size={16} />
                  <p>{aiText}</p>
                  <button
                    type="button"
                    onClick={() => change("comment", aiText)}
                  >
                    <Check size={14} /> Use this
                  </button>
                </div>
              )}
            </div>
            <div className="form-footer">
              <span className="save-hint">
                <ClipboardCheck size={17} /> Saves as{" "}
                {monthLabel(new Date().toISOString().slice(0, 7) + "-01")}
              </span>
              <button className="primary-button" disabled={loading}>
                {loading ? "Saving..." : "Save check-in"}{" "}
                <ArrowRight size={17} />
              </button>
            </div>
          </form>
          {latest && (
            <div className="last-review">
              <span>LAST CHECK-IN</span>
              <strong>
                {monthLabel(latest.review_month)} · {average(latest)} average
              </strong>
              <p>“{latest.comment}”</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

async function coachFeedback(employee, form) {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  const prompt = `You are a thoughtful manager coach. Rewrite this manager note for ${employee.name} into warm, concise, specific feedback (2-3 sentences). Keep the meaning, mention one strength and one actionable next step if possible. Scores: output quality ${form.output_quality}/5, attendance ${form.attendance}/5, teamwork ${form.teamwork}/5. Note: ${form.comment}`;
  if (key) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        },
      );
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text.trim();
    } catch (_) {}
  }
  await new Promise((resolve) => setTimeout(resolve, 700));
  return `${form.comment.trim()} A great next step would be to keep building on this momentum and share one learning with the team next month.`;
}

function EmployeeDashboard({ employee, reviews }) {
  const sorted = [...reviews].sort((a, b) =>
    b.review_month.localeCompare(a.review_month),
  );
  const avg = reviews.length
    ? (
        reviews.reduce((sum, r) => sum + Number(average(r)), 0) / reviews.length
      ).toFixed(1)
    : "—";
  return (
    <>
      <div className="page-heading employee-heading">
        <div>
          <p className="eyebrow">MY PROGRESS</p>
          <h1>
            Hi, {employee.name.split(" ")[0]} <span className="wave">✦</span>
          </h1>
          <p className="muted">A look back at your growth and feedback.</p>
        </div>
        <div className="profile-summary">
          <span className={`avatar avatar-${employee.color}`}>
            {employee.initials}
          </span>
          <div>
            <strong>{employee.role}</strong>
            <small>
              Average score <b>{avg}</b> / 5
            </small>
          </div>
        </div>
      </div>
      <div className="timeline-wrap">
        <div className="timeline-top">
          <div>
            <h2>Your check-in history</h2>
            <p className="muted">Feedback from your manager, month by month.</p>
          </div>
          <span className="count-chip">
            {reviews.length} {reviews.length === 1 ? "check-in" : "check-ins"}
          </span>
        </div>
        {sorted.length ? (
          <div className="timeline">
            {sorted.map((review) => (
              <article className="timeline-item" key={review.id}>
                <div className="timeline-marker">
                  <Check size={16} />
                </div>
                <div className="timeline-date">
                  {monthLabel(review.review_month)}
                </div>
                <div className="feedback-card">
                  <div className="feedback-head">
                    <div>
                      <span className="eyebrow">MONTHLY CHECK-IN</span>
                      <h3>Progress snapshot</h3>
                    </div>
                    <div className="big-score">
                      <strong>{average(review)}</strong>
                      <small>average</small>
                    </div>
                  </div>
                  <div className="mini-scores">
                    {[
                      ["Output quality", review.output_quality],
                      ["Attendance", review.attendance],
                      ["Teamwork", review.teamwork],
                    ].map(([label, score]) => (
                      <div key={label}>
                        <span>{label}</span>
                        <div className="bar">
                          <i style={{ width: `${score * 20}%` }} />
                        </div>
                        <b>{score}</b>
                      </div>
                    ))}
                  </div>
                  <div className="manager-note">
                    <span className="avatar avatar-indigo">MR</span>
                    <div>
                      <small>Feedback from Maya Rodriguez</small>
                      <p>{review.comment}</p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <ClipboardCheck size={30} />
            <h3>Your first check-in is on its way</h3>
            <p>Your manager’s monthly feedback will appear here.</p>
          </div>
        )}
      </div>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
