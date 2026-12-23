
import React, { useEffect, useState } from "react";
import "./App.css";
import Login from "./pages/Login";
import Register from "./pages/Register";
const initialTasks = [
  {
    id: 1,
    title: "Revise Digital Signal Processing",
    subject: "DSP",
    date: new Date().toLocaleDateString("en-CA"),
    time: "10:00",
    status: "Pending",
  },
  {
    id: 2,
    title: "Practice Analog Circuits",
    subject: "Analog",
    date: new Date().toLocaleDateString("en-CA"),
    time: "14:00",
    status: "Completed",
  },
];

function App() {
  const [loggedIn, setLoggedIn] = useState(
  !!localStorage.getItem("token")
);

const [authPage, setAuthPage] = useState("login");

function handleLogin() {
  setLoggedIn(true);
  setPage("Dashboard");
}

function handleLogout() {
  localStorage.removeItem("token");
  setLoggedIn(false);
  setAuthPage("login");
  setPage("Dashboard");
}
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem("plannerTasks");
      return saved ? JSON.parse(saved) : initialTasks;
    } catch {
      return initialTasks;
    }
  });

  const [page, setPage] = useState("Dashboard");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );
  const [time, setTime] = useState("10:00");

  const [sessions, setSessions] = useState(
    () => Number(localStorage.getItem("plannerSessions")) || 0
  );

  const [duration, setDuration] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(1500);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    localStorage.setItem("plannerTasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("plannerSessions", String(sessions));
  }, [sessions]);

  useEffect(() => {
    if (!running) return;

    const timer = setInterval(() => {
      setSecondsLeft((previous) => {
        if (previous <= 1) {
          clearInterval(timer);
          setRunning(false);
          setSessions((count) => count + 1);
          alert("Focus session completed! Take a break.");
          return 0;
        }
        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [running]);
    if (!loggedIn) {
  return (
    <div className="auth-container">
      {authPage === "login" ? (
        <>
          <Login onLogin={handleLogin} />
          <p>
            Don't have an account?{" "}
            <button onClick={() => setAuthPage("register")}>
              Register
            </button>
          </p>
        </>
      ) : (
        <>
          <Register />
          <p>
            Already have an account?{" "}
            <button onClick={() => setAuthPage("login")}>
              Login
            </button>
          </p>
        </>
      )}
    </div>
  );
}
  const completed = tasks.filter(
    (task) => task.status === "Completed"
  );

  const pending = tasks.filter(
    (task) => task.status === "Pending"
  );

  const progress = tasks.length
    ? Math.round((completed.length / tasks.length) * 100)
    : 0;

  const today = new Date().toLocaleDateString("en-CA");

  const todayTasks = tasks.filter(
    (task) => task.date === today
  );

  const upcoming = tasks
    .filter(
      (task) =>
        task.status === "Pending" && task.date >= today
    )
    .sort((a, b) =>
      `${a.date} ${a.time}`.localeCompare(
        `${b.date} ${b.time}`
      )
    );

  function addTask(e) {
    e.preventDefault();

    const newTask = {
      id: Date.now(),
      title,
      subject,
      date,
      time,
      status: "Pending",
    };

    setTasks((previous) => [...previous, newTask]);
    setTitle("");
    setSubject("");
  }

  function toggleTask(id) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? {
              ...task,
              status:
                task.status === "Completed"
                  ? "Pending"
                  : "Completed",
            }
          : task
      )
    );
  }

  function deleteTask(id) {
    if (window.confirm("Delete this task?")) {
      setTasks((previous) =>
        previous.filter((task) => task.id !== id)
      );
    }
  }

  function startTimer() {
    if (secondsLeft === 0) {
      setSecondsLeft(duration * 60);
    }
    setRunning(true);
  }

  function resetTimer() {
    setRunning(false);
    setSecondsLeft(duration * 60);
  }

  const formattedTime =
    `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:` +
    `${String(secondsLeft % 60).padStart(2, "0")}`;

  const navigation = [
    { name: "Dashboard", icon: "⌂" },
    { name: "My Tasks", icon: "▤" },
    { name: "Reminders", icon: "♧" },
    { name: "Study Sessions", icon: "◷" },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>StudyFlow</h2>
            <span>SMART STUDY PLANNER</span>
          </div>
        </div>

        <p className="nav-label">MAIN MENU</p>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                page === item.name ? "active" : ""
              }`}
              onClick={() => setPage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-note">
          <span>✧</span>
          <h3>Keep going!</h3>
          <p>Small steps every day create big achievements.</p>
        </div>

        <div className="sidebar-footer">
          StudyFlow © 2026
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome-label">
              YOUR PERSONAL STUDY SPACE
            </p>
            <h1>{page}</h1>
            <p className="date-label">
              {new Date().toDateString()}
            </p>
          </div>

          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>Student</strong>
              <span>Learning every day</span>
            </div>
          </div>
          <button className="logout-button" onClick={handleLogout}>
  Logout
</button>
        </header>

        {page === "Dashboard" && (
          <>
            <section className="welcome-card">
              <div>
                <span className="welcome-pill">
                  ✦ YOUR DAILY OVERVIEW
                </span>
                <h2>Make today count!</h2>
                <p>
                  Stay focused, manage your time and
                  achieve your study goals.
                </p>
              </div>
              <div className="welcome-art">📚</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card lavender">
                <span className="stat-icon">▤</span>
                <p>Total Tasks</p>
                <h2>{tasks.length}</h2>
                <span>All your study tasks</span>
              </div>

              <div className="stat-card blue">
                <span className="stat-icon">◷</span>
                <p>Pending Tasks</p>
                <h2>{pending.length}</h2>
                <span>Waiting to be completed</span>
              </div>

              <div className="stat-card pink">
                <span className="stat-icon">✓</span>
                <p>Completed Tasks</p>
                <h2>{completed.length}</h2>
                <span>Great work so far!</span>
              </div>

              <div className="stat-card peach">
                <span className="stat-icon">🔥</span>
                <p>Study Sessions</p>
                <h2>{sessions}</h2>
                <span>Focus sessions completed</span>
              </div>
            </section>

            <section className="content-grid">
              <div className="panel">
                <h3>Overall Study Progress</h3>
                <p className="muted">Your learning journey</p>
                <div className="progress-number">
                  {progress}%
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="progress-legend">
                  <span>Completed: {completed.length}</span>
                  <span>Remaining: {pending.length}</span>
                </div>
              </div>

              <div className="panel">
                <h3>Today's Study Plan</h3>
                <p className="muted">
                  Your schedule for today
                </p>
                <h2>{todayTasks.length} Tasks</h2>

                {todayTasks.length === 0 ? (
                  <p className="empty-message">
                    No tasks scheduled today.
                  </p>
                ) : (
                  todayTasks.map((task) => (
                    <div className="mini-task" key={task.id}>
                      <div>
                        <strong>{task.title}</strong>
                        <span>
                          {task.time} · {task.subject}
                        </span>
                      </div>
                      <span>{task.status}</span>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Upcoming Reminders</h3>
                  <p className="muted">
                    Your next study activities
                  </p>
                </div>
                <button
                  className="text-button"
                  onClick={() => setPage("Reminders")}
                >
                  View all →
                </button>
              </div>

              {upcoming.length === 0 ? (
                <p className="empty-message">
                  No upcoming reminders.
                </p>
              ) : (
                upcoming.slice(0, 4).map((task) => (
                  <div className="reminder-item" key={task.id}>
                    <div className="reminder-icon">🔔</div>
                    <div>
                      <strong>{task.title}</strong>
                      <span>
                        {task.subject} · {task.date} · {task.time}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </section>
          </>
        )}

        {page === "My Tasks" && (
          <section className="panel page-panel">
            <h2>Manage Your Study Tasks</h2>
            <p className="muted">
              Create and organize your learning schedule.
            </p>

            <form className="task-form" onSubmit={addTask}>
              <input
                placeholder="Task title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <input
                placeholder="Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />

              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />

              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />

              <button className="primary-button" type="submit">
                + Add Task
              </button>
            </form>

            <h3>My Study Tasks ({tasks.length})</h3>

            {tasks.length === 0 ? (
              <p className="empty-message">
                No tasks yet. Add your first task!
              </p>
            ) : (
              tasks.map((task) => (
                <div className="task-row" key={task.id}>
                  <div className="task-details">
                    <strong>{task.title}</strong>
                    <span>
                      {task.subject} · {task.date} · {task.time}
                    </span>
                  </div>

                  <span
                    className={`status ${
                      task.status === "Completed" ? "done" : ""
                    }`}
                  >
                    {task.status}
                  </span>

                  <button
                    className="small-button"
                    onClick={() => toggleTask(task.id)}
                  >
                    {task.status === "Completed"
                      ? "Undo"
                      : "Complete"}
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => deleteTask(task.id)}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </section>
        )}

        {page === "Reminders" && (
          <section className="panel page-panel">
            <h2>🔔 Study Reminders</h2>
            <p className="muted">
              Never miss your upcoming study tasks.
            </p>

            {upcoming.length === 0 ? (
              <p className="empty-message">
                No reminders available. Add a task first.
              </p>
            ) : (
              upcoming.map((task) => (
                <div className="reminder-item" key={task.id}>
                  <div className="reminder-icon">⏰</div>
                  <div>
                    <strong>{task.title}</strong>
                    <span>
                      {task.subject} · {task.date} · {task.time}
                    </span>
                  </div>
                  <span className="reminder-tag">Upcoming</span>
                </div>
              ))
            )}

            <p className="reminder-note">
              These are in-app reminders. Browser notifications
              are not enabled yet.
            </p>
          </section>
        )}

        {page === "Study Sessions" && (
          <section className="session-layout">
            <div className="panel timer-panel">
              <span className="welcome-pill">✦ FOCUS MODE</span>
              <h2>Time to concentrate!</h2>
              <p className="muted">
                One focused session at a time.
              </p>

              <div className="timer-circle">
                <div>
                  <strong>{formattedTime}</strong>
                  <span>{running ? "FOCUSING" : "READY"}</span>
                </div>
              </div>

              <label>Session duration</label>

              <select
                value={duration}
                disabled={running}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  setDuration(value);
                  setSecondsLeft(value * 60);
                }}
              >
                <option value={15}>15 minutes</option>
                <option value={25}>25 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
              </select>

              <div className="timer-actions">
                {!running ? (
                  <button
                    className="primary-button"
                    onClick={startTimer}
                  >
                    Start Focus
                  </button>
                ) : (
                  <button
                    className="primary-button"
                    onClick={() => setRunning(false)}
                  >
                    Pause
                  </button>
                )}

                <button
                  className="secondary-button"
                  onClick={resetTimer}
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="panel session-summary">
              <h3>Your Session Summary</h3>
              <div className="session-stat">
                <span>Completed Sessions</span>
                <strong>{sessions}</strong>
              </div>
              <div className="session-stat">
                <span>Selected Duration</span>
                <strong>{duration} min</strong>
              </div>
              <p className="reminder-note">
                Complete the timer to record a focus session.
              </p>
            </div>
          </section>
        )}

        <footer className="main-footer">
          Made for your learning journey <span>♥</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
