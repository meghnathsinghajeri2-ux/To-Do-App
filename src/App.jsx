
import { useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      return;
    }

    const q = query(
      collection(db, "tasks"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setTasks(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }))
        );
      },
      (err) => setError(err.message)
    );

    return unsubscribe;
  }, [user]);

  const register = async () => {
    setError("");
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError(err.message);
    }
  };

  const login = async () => {
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError(err.message);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setTasks([]);
  };

  const addTask = async () => {
    if (!task.trim()) return;

    try {
      await addDoc(collection(db, "tasks"), {
        userId: user.uid,
        text: task.trim(),
        completed: false,
        createdAt: serverTimestamp(),
      });
      setTask("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleTask = async (item) => {
    try {
      await updateDoc(doc(db, "tasks", item.id), {
        completed: !item.completed,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const removeTask = async (id) => {
    try {
      await deleteDoc(doc(db, "tasks", id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="loading">Loading your To-Do App...</div>;
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand">TaskFlow</div>
        <p>Organize your day. Get things done.</p>
      </header>

      {!user ? (
        <div className="auth-card">
          <h2>Welcome to TaskFlow</h2>
          <p className="subtitle">Sign in or create your account</p>

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password (minimum 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="auth-buttons">
            <button onClick={login}>Login</button>
            <button className="secondary" onClick={register}>
              Sign Up
            </button>
          </div>

          {error && <p className="error">{error}</p>}
        </div>
      ) : (
        <main className="dashboard">
          <div className="welcome">
            <div>
              <h2>My Tasks</h2>
              <p>Welcome, {user.email}</p>
            </div>
            <button className="logout" onClick={logout}>
              Logout
            </button>
          </div>

          <div className="stats">
            <div className="stat-card">
              <span>Total Tasks</span>
              <strong>{tasks.length}</strong>
            </div>
            <div className="stat-card">
              <span>Completed</span>
              <strong>{tasks.filter((t) => t.completed).length}</strong>
            </div>
            <div className="stat-card">
              <span>Pending</span>
              <strong>{tasks.filter((t) => !t.completed).length}</strong>
            </div>
          </div>

          <div className="add-task">
            <input
              type="text"
              placeholder="What do you need to do?"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
            />
            <button onClick={addTask}>+ Add Task</button>
          </div>

          {error && <p className="error">{error}</p>}

          <div className="task-list">
            {tasks.length === 0 ? (
              <div className="empty">
                <h3>No tasks yet!</h3>
                <p>Add your first task above.</p>
              </div>
            ) : (
              tasks.map((item) => (
                <div className="task-item" key={item.id}>
                  <button
                    className={`check ${item.completed ? "checked" : ""}`}
                    onClick={() => toggleTask(item)}
                    title="Mark task complete"
                  >
                    {item.completed ? "✓" : ""}
                  </button>

                  <span className={item.completed ? "done" : ""}>
                    {item.text}
                  </span>

                  <button
                    className="delete"
                    onClick={() => removeTask(item.id)}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </main>
      )}
    </div>
  );
}
