"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";

const CATEGORIES = [
  "SUPPLIES",
  "RENT",
  "UTILITIES",
  "STOCK",
  "MAINTENANCE",
  "PAYROLL",
  "OTHER",
];
const PAYMENT_METHODS = ["CASH", "CARD", "OTHER"];
const STATUSES = ["PAID", "PENDING", "CANCELLED"];

const today = () => new Date().toISOString().split("T")[0];

export default function AddExpenseForm() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    date: today(),
    category: "SUPPLIES",
    description: "",
    amount: "",
    paymentMethod: "CASH",
    status: "PAID",
    notes: "",
  });

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.description.trim()) {
      setError("Description is required.");
      return;
    }
    const parsedAmount = parseFloat(form.amount);
    if (!form.amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Enter a valid amount greater than 0.");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, amount: parsedAmount }),
    });
    setLoading(false);

    if (res.ok) {
      setShow(false);
      setForm({
        date: today(),
        category: "SUPPLIES",
        description: "",
        amount: "",
        paymentMethod: "CASH",
        status: "PAID",
        notes: "",
      });
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Failed to add expense.");
    }
  }

  if (!show) {
    return (
      <Button onClick={() => setShow(true)}>+ Add Expense</Button>
    );
  }

  return (
    <div
      className="rounded-xl shadow-sm p-6 mb-6"
      style={{ backgroundColor: "#FFFCF6", border: "1px solid #E2DDD2" }}
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-base font-bold" style={{ color: "#151817" }}>New Expense</h3>
        <button
          onClick={() => {
            setShow(false);
            setError(null);
          }}
          className="text-sm font-medium transition-colors"
          style={{ color: "#6C746F" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#C8443C"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "#6C746F"; }}
        >
          ✕ Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        {/* Date */}
        <div>
          <label
            className="block text-xs uppercase tracking-widest font-semibold mb-1"
            style={{ color: "#6C746F" }}
          >
            Date
          </label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
            className="w-full text-sm rounded-lg px-3 py-2 focus:outline-none"
            style={{ border: "1px solid #E2DDD2", backgroundColor: "#F7F5EF", color: "#151817" }}
          />
        </div>

        {/* Amount */}
        <div>
          <label
            className="block text-xs uppercase tracking-widest font-semibold mb-1"
            style={{ color: "#6C746F" }}
          >
            Amount (IQD)
          </label>
          <input
            type="number"
            name="amount"
            value={form.amount}
            onChange={handleChange}
            min="1"
            step="1"
            placeholder="0"
            required
            className="w-full text-sm rounded-lg px-3 py-2 focus:outline-none"
            style={{ border: "1px solid #E2DDD2", backgroundColor: "#F7F5EF", color: "#151817" }}
          />
        </div>

        {/* Category */}
        <div>
          <label
            className="block text-xs uppercase tracking-widest font-semibold mb-1"
            style={{ color: "#6C746F" }}
          >
            Category
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full text-sm rounded-lg px-3 py-2 focus:outline-none"
            style={{ border: "1px solid #E2DDD2", backgroundColor: "#F7F5EF", color: "#151817" }}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0) + c.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Payment method */}
        <div>
          <label
            className="block text-xs uppercase tracking-widest font-semibold mb-1"
            style={{ color: "#6C746F" }}
          >
            Payment Method
          </label>
          <select
            name="paymentMethod"
            value={form.paymentMethod}
            onChange={handleChange}
            className="w-full text-sm rounded-lg px-3 py-2 focus:outline-none"
            style={{ border: "1px solid #E2DDD2", backgroundColor: "#F7F5EF", color: "#151817" }}
          >
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {m.charAt(0) + m.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div className="col-span-2">
          <label
            className="block text-xs uppercase tracking-widest font-semibold mb-1"
            style={{ color: "#6C746F" }}
          >
            Description
          </label>
          <input
            type="text"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="What was this expense for?"
            required
            className="w-full text-sm rounded-lg px-3 py-2 focus:outline-none"
            style={{ border: "1px solid #E2DDD2", backgroundColor: "#F7F5EF", color: "#151817" }}
          />
        </div>

        {/* Status */}
        <div>
          <label
            className="block text-xs uppercase tracking-widests font-semibold mb-1"
            style={{ color: "#6C746F" }}
          >
            Status
          </label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full text-sm rounded-lg px-3 py-2 focus:outline-none"
            style={{ border: "1px solid #E2DDD2", backgroundColor: "#F7F5EF", color: "#151817" }}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0) + s.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Notes */}
        <div className="col-span-2">
          <label
            className="block text-xs uppercase tracking-widest font-semibold mb-1"
            style={{ color: "#6C746F" }}
          >
            Notes (optional)
          </label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows={2}
            placeholder="Any additional notes..."
            className="w-full text-sm rounded-lg px-3 py-2 focus:outline-none resize-none"
            style={{ border: "1px solid #E2DDD2", backgroundColor: "#F7F5EF", color: "#151817" }}
          />
        </div>

        {/* Error */}
        {error && (
          <div className="col-span-2">
            <p
              className="text-xs rounded-lg px-3 py-2"
              style={{
                color: "#C8443C",
                backgroundColor: "rgba(200,68,60,0.08)",
                border: "1px solid rgba(200,68,60,0.2)",
              }}
            >
              {error}
            </p>
          </div>
        )}

        {/* Submit */}
        <div className="col-span-2 flex justify-end gap-3 pt-1">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setShow(false);
              setError(null);
            }}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Saving…" : "Save Expense"}
          </Button>
        </div>
      </form>
    </div>
  );
}
