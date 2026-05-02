"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
import TimerDisplay from "@/components/TimerDisplay";
import Button from "@/components/Button";

interface ActiveSession {
  id: string;
  startedAt: string;
  pausedAt: string | null;
  totalPausedSeconds: number;
  status: "ACTIVE" | "PAUSED";
  customerName: string | null;
}

interface TableCardProps {
  id: string;
  number: number;
  name: string;
  status: "AVAILABLE" | "RUNNING" | "PAUSED" | "FINISHED" | "MAINTENANCE";
  hourlyRate: number;
  activeSession: ActiveSession | null;
}

export default function TableCard({
  id,
  number,
  name,
  status: initialStatus,
  hourlyRate,
  activeSession: initialSession,
}: TableCardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [showStartInput, setShowStartInput] = useState(false);

  // Derive live state from router refreshes
  const status = initialStatus;
  const activeSession = initialSession;

  async function callAction(endpoint: string, body?: object) {
    setError(null);
    const res = await fetch(`/api/tables/${id}/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Action failed");
      return false;
    }
    return true;
  }

  function refresh() {
    startTransition(() => {
      router.refresh();
    });
  }

  async function handleStart() {
    const ok = await callAction("start", { customerName: customerName || undefined });
    if (ok) {
      setShowStartInput(false);
      setCustomerName("");
      refresh();
    }
  }

  async function handlePause() {
    const ok = await callAction("pause");
    if (ok) refresh();
  }

  async function handleResume() {
    const ok = await callAction("resume");
    if (ok) refresh();
  }

  async function handleStop() {
    if (!confirm(`Stop session on ${name}? This will mark the table as available.`))
      return;
    const ok = await callAction("stop");
    if (ok) refresh();
  }

  const isRunning = status === "RUNNING";
  const isPaused = status === "PAUSED";
  const isAvailable = status === "AVAILABLE";

  return (
    <div
      className={`rounded-xl border shadow-sm p-5 flex flex-col gap-3`}
      style={{
        backgroundColor: "#FFFCF6",
        borderColor: isRunning ? "#C9871A" : isPaused ? "#C9871A" : "#E2DDD2",
        borderWidth: isRunning || isPaused ? "1.5px" : "1px",
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#6C746F" }}>
            Table {number}
          </p>
          <p className="text-base font-bold mt-0.5" style={{ color: "#151817" }}>{name}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      {/* Timer and session info */}
      {activeSession ? (
        <div className="rounded-lg px-4 py-3 space-y-1" style={{ backgroundColor: "#F7F5EF", border: "1px solid #E2DDD2" }}>
          <TimerDisplay
            startedAt={activeSession.startedAt}
            totalPausedSeconds={activeSession.totalPausedSeconds}
            isPaused={isPaused}
            pausedAt={activeSession.pausedAt}
            tableName={name}
          />
          {activeSession.customerName && (
            <p className="text-xs" style={{ color: "#6C746F" }}>
              Customer: {activeSession.customerName}
            </p>
          )}
          <p className="text-xs" style={{ color: "#6C746F" }}>
            IQD {hourlyRate}/hr
          </p>
        </div>
      ) : (
        <div className="rounded-lg px-4 py-3" style={{ backgroundColor: "#F7F5EF", border: "1px solid #E2DDD2" }}>
          <p className="text-sm" style={{ color: "#6C746F" }}>
            {status === "MAINTENANCE" ? "Under maintenance" : "No active session"}
          </p>
          <p className="text-xs mt-0.5" style={{ color: "#6C746F" }}>IQD {hourlyRate}/hr</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs rounded px-3 py-1.5" style={{ color: "#C8443C", backgroundColor: "rgba(200,68,60,0.08)" }}>
          {error}
        </p>
      )}

      {/* Start Input */}
      {showStartInput && isAvailable && (
        <div className="flex gap-2">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Customer name (optional)"
            className="flex-1 text-sm rounded-lg px-3 py-1.5 focus:outline-none"
            style={{
              border: "1px solid #E2DDD2",
              backgroundColor: "#FFFCF6",
              color: "#151817",
            }}
            onKeyDown={(e) => e.key === "Enter" && handleStart()}
          />
          <Button size="sm" onClick={handleStart} disabled={isPending}>
            Go
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setShowStartInput(false);
              setCustomerName("");
            }}
          >
            ✕
          </Button>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2 pt-1">
        {isAvailable && !showStartInput && (
          <Button size="sm" onClick={() => setShowStartInput(true)} disabled={isPending}>
            Start
          </Button>
        )}
        {isRunning && (
          <>
            <Button size="sm" variant="secondary" onClick={handlePause} disabled={isPending}>
              Pause
            </Button>
            <Button size="sm" variant="danger" onClick={handleStop} disabled={isPending}>
              Stop
            </Button>
          </>
        )}
        {isPaused && (
          <>
            <Button size="sm" onClick={handleResume} disabled={isPending}>
              Resume
            </Button>
            <Button size="sm" variant="danger" onClick={handleStop} disabled={isPending}>
              Stop
            </Button>
          </>
        )}
        {(isRunning || isPaused) && (
          <Button
            size="sm"
            variant="ghost"
            disabled={isPending}
            onClick={() => router.push("/cashier")}
          >
            Open Tab
          </Button>
        )}
      </div>
    </div>
  );
}
