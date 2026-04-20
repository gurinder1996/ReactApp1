// src/App.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import { FocusControls } from "./components/FocusControls";
import { SessionList } from "./components/SessionList";
import { TimerDisplay } from "./components/TimerDisplay";
import type { FocusSession } from "./Models/focus";
import { formatDuration } from "./Models/focus";

/**
 * App is the main component that runs the focus tracker application
 * uses useState for state management, useEffect for the timer,
 * useRef to hold start time, and useMemo for calculating totals
 */
export default function App() {
  // tracks what the user types in the task name input
  const [taskInput, setTaskInput] = useState<string>("");

  // tracks if a focus session is currently running or not
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // how many seconds have passed since session started
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // stores the task name when user clicks start so it doesnt change
  const [activeTaskName, setActiveTaskName] = useState<string>("");

  // array of all completed focus sessions
  const [sessions, setSessions] = useState<FocusSession[]>([]);

  // useRef to hold the start time without causing re-renders
  const startTimeRef = useRef<number | null>(null);

  // useMemo to calculate total focus time from all completed sessions
  // only recalculates when sessions array changes
  const totalFocusedSeconds = useMemo(() => {
    return sessions.reduce((sum, s) => sum + s.durationSeconds, 0);
  }, [sessions]);

  // start a new focus session
  function startSession() {
    const trimmed = taskInput.trim();
    if (!trimmed) return;

    // set running to true and save the task name
    setIsRunning(true);
    setActiveTaskName(trimmed);
    setElapsedSeconds(0);
    startTimeRef.current = Date.now();
  }

  // stop the current session and log it to the list
  function stopSession() {
    if (!isRunning) return;

    const endAt = Date.now();
    const startAt = startTimeRef.current ?? endAt;

    // calculate how long the session was in seconds
    const finalDuration = Math.max(
      0,
      Math.floor((endAt - startAt) / 1000)
    );

    // generate unique id for the session
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : String(endAt);

    // create the session object with all the info
    const newSession: FocusSession = {
      id,
      taskName: activeTaskName || taskInput.trim() || "Untitled Task",
      durationSeconds: finalDuration,
      startAt,
      endAt,
    };

    // add new session to the front of the list
    setSessions((prev) => [newSession, ...prev]);

    // reset everything back to default
    setIsRunning(false);
    setElapsedSeconds(0);
    setActiveTaskName("");
    setTaskInput("");
    startTimeRef.current = null;
  }

  // useEffect for the timer - runs every second while session is running
  // cleanup function clears the interval when we stop or component unmounts
  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      const startedAt = startTimeRef.current;
      if (startedAt !== null) {
        const seconds = Math.floor((Date.now() - startedAt) / 1000);
        setElapsedSeconds(seconds);
      }
    }, 1000);

    // cleanup to prevent memory leaks
    return () => window.clearInterval(interval);
  }, [isRunning]);

  return (
    <main className="app">
      <h1>Focus Tracker</h1>

      <p className="subtitle">
        Track your focus sessions and review completed work.
      </p>

      {/* focus controls component - handles the input and start/stop buttons */}
      <FocusControls
        taskInput={taskInput}
        onTaskChange={setTaskInput}
        isRunning={isRunning}
        onStart={startSession}
        onStop={stopSession}
      />

      {/* timer display - shows seconds counting up */}
      <TimerDisplay
        seconds={elapsedSeconds}
        isRunning={isRunning}
      />

      {/* summary card showing total time from all sessions */}
      <section className="summaryCard">
        <h2>Total Focus Time</h2>
        <p>{formatDuration(totalFocusedSeconds)}</p>
      </section>

      {/* list of completed sessions */}
      <SessionList sessions={sessions} />
    </main>
  );
}
