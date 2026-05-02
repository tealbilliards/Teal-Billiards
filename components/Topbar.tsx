interface TopbarProps {
  title: string;
  adminName?: string;
}

export default function Topbar({ title, adminName }: TopbarProps) {
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header
      className="h-16 flex items-center justify-between px-6 shrink-0"
      style={{
        backgroundColor: "#FFFCF6",
        borderBottom: "1px solid #E2DDD2",
      }}
    >
      <h1 className="text-xl font-bold tracking-tight" style={{ color: "#151817" }}>
        {title}
      </h1>
      <div className="flex items-center gap-4 text-sm" style={{ color: "#6C746F" }}>
        <span className="hidden md:block">{dateStr}</span>
        {adminName && (
          <span
            className="text-xs font-semibold px-3 py-1.5 rounded-full"
            style={{ backgroundColor: "#0B5B55", color: "#F6F1E8" }}
          >
            {adminName}
          </span>
        )}
      </div>
    </header>
  );
}
