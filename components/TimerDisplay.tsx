"use client";

import { useEffect, useRef, useState } from "react";

interface TimerDisplayProps {
  startedAt: string;
  totalPausedSeconds: number;
  isPaused: boolean;
  pausedAt?: string | null;
  tableName?: string;
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function fireHourNotification(tableName: string, hours: number) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("table-hour-alert", { detail: { tableName, hours } })
  );
}

export default function TimerDisplay({
  startedAt,
  totalPausedSeconds,
  isPaused,
  pausedAt,
  tableName = "Table",
}: TimerDisplayProps) {
  const [elapsed, setElapsed] = useState(0);
  const lastNotifiedHourRef = useRef(-1);

  useEffect(() => {
    let initialized = false;

    function computeElapsed() {
      const start = new Date(startedAt).getTime();
      const now = Date.now();
      let paused = totalPausedSeconds * 1000;
      if (isPaused && pausedAt) {
        paused += now - new Date(pausedAt).getTime();
      }
      return Math.max(0, Math.floor((now - start - paused) / 1000));
    }

    function tick() {
      const e = computeElapsed();
      setElapsed(e);
      // On first tick, establish baseline so we don't notify for already-elapsed hours
      if (!initialized) {
        initialized = true;
        lastNotifiedHourRef.current = Math.floor(e / 3600);
        return;
      }
      const completedHours = Math.floor(e / 3600);
      if (completedHours > lastNotifiedHourRef.current) {
        lastNotifiedHourRef.current = completedHours;
        fireHourNotification(tableName, completedHours);
      }
    }

    tick();
    if (isPaused) return;
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [startedAt, totalPausedSeconds, isPaused, pausedAt, tableName]);

  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  return (
    <span className="font-mono text-lg font-semibold tabular-nums">
      {hours > 0 && <>{pad(hours)}:</>}
      {pad(minutes)}:{pad(seconds)}
    </span>
  );
}
