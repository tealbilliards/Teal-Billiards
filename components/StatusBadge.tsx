type Status =
  | "AVAILABLE"
  | "RUNNING"
  | "PAUSED"
  | "FINISHED"
  | "MAINTENANCE"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED"
  | "OPEN"
  | "HELD"
  | "PAID"
  | "PENDING";

const statusConfig: Record<Status, { label: string; bg: string; text: string }> = {
  AVAILABLE:   { label: "Available",   bg: "rgba(29,138,88,0.12)",  text: "#1D8A58" },
  RUNNING:     { label: "Running",     bg: "rgba(201,135,26,0.12)", text: "#C9871A" },
  ACTIVE:      { label: "Active",      bg: "rgba(201,135,26,0.12)", text: "#C9871A" },
  PAUSED:      { label: "Paused",      bg: "rgba(201,135,26,0.10)", text: "#b87510" },
  FINISHED:    { label: "Finished",    bg: "rgba(108,116,111,0.12)",text: "#6C746F" },
  MAINTENANCE: { label: "Maintenance", bg: "rgba(200,68,60,0.12)",  text: "#C8443C" },
  COMPLETED:   { label: "Completed",   bg: "rgba(108,116,111,0.12)",text: "#6C746F" },
  CANCELLED:   { label: "Cancelled",   bg: "rgba(200,68,60,0.10)",  text: "#C8443C" },
  OPEN:        { label: "Open",        bg: "rgba(5,100,97,0.10)",   text: "#056461" },
  HELD:        { label: "Held",        bg: "rgba(46,111,158,0.12)", text: "#2E6F9E" },
  PAID:        { label: "Paid",        bg: "rgba(29,138,88,0.12)",  text: "#1D8A58" },
  PENDING:     { label: "Pending",     bg: "rgba(201,135,26,0.12)", text: "#C9871A" },
};

export default function StatusBadge({ status }: { status: Status }) {
  const config = statusConfig[status] ?? {
    label: status,
    bg: "rgba(108,116,111,0.12)",
    text: "#6C746F",
  };

  return (
    <span
      className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide"
      style={{ backgroundColor: config.bg, color: config.text }}
    >
      {config.label}
    </span>
  );
}
