"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

const FILTERS = ["All", "Active", "Available", "Paused", "Finished", "Maintenance"] as const;

export default function TableFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get("filter") ?? "All";

  function setFilter(filter: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (filter === "All") {
      params.delete("filter");
    } else {
      params.set("filter", filter);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {FILTERS.map((f) => (
        <button
          key={f}
          onClick={() => setFilter(f)}
          className="px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-150 cursor-pointer"
          style={{
            backgroundColor: current === f ? "#0B5B55" : "#FFFCF6",
            color: current === f ? "#F6F1E8" : "#6C746F",
            border: current === f ? "1px solid #0B5B55" : "1px solid #E2DDD2",
          }}
        >
          {f}
        </button>
      ))}
    </div>
  );
}
