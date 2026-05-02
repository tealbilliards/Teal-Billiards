interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  accent?: "teal" | "red" | "gray" | "green";
}

const accentLeft: Record<string, string> = {
  teal:  "#056461",
  red:   "#C8443C",
  gray:  "#6C746F",
  green: "#1D8A58",
};

const accentValue: Record<string, string> = {
  teal:  "#056461",
  red:   "#C8443C",
  gray:  "#151817",
  green: "#1D8A58",
};

export default function StatCard({
  label,
  value,
  sub,
  accent = "teal",
}: StatCardProps) {
  return (
    <div
      className="rounded-xl p-5 shadow-sm border-l-4"
      style={{
        backgroundColor: "#FFFCF6",
        border: `1px solid #E2DDD2`,
        borderLeft: `4px solid ${accentLeft[accent]}`,
      }}
    >
      <p
        className="text-xs font-semibold uppercase tracking-widest mb-1.5"
        style={{ color: "#6C746F" }}
      >
        {label}
      </p>
      <p
        className="text-3xl font-bold tabular-nums"
        style={{ color: accentValue[accent] }}
      >
        {value}
      </p>
      {sub && (
        <p className="text-xs mt-1.5" style={{ color: "#6C746F" }}>
          {sub}
        </p>
      )}
    </div>
  );
}
