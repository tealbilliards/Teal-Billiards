"use client";

import { useState } from "react";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import AddExpenseForm from "@/components/AddExpenseForm";

type PaymentRow = {
  id: string;
  amount: number;
  method: string;
  createdAt: Date;
  tab: { customerName: string };
};

type ExpenseRow = {
  id: string;
  date: Date;
  category: string;
  description: string;
  amount: number;
  paymentMethod: string;
  status: string;
  notes: string | null;
  paidBy: { name: string };
};

interface Props {
  todayIncome: number;
  monthIncome: number;
  monthExpenses: number;
  payments: PaymentRow[];
  todayExpenses: number;
  weekExpenses: number;
  pendingExpenses: number;
  expenses: ExpenseRow[];
}

function formatCurrency(amount: number) {
  return `IQD ${Math.round(amount).toLocaleString()}`;
}

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function RevenueTabs(props: Props) {
  const [activeTab, setActiveTab] = useState<"revenue" | "expenses">("revenue");
  const netProfit = props.monthIncome - props.monthExpenses;

  return (
    <div>
      {/* Tab switcher */}
      <div className="flex gap-2 mb-6">
        {(["revenue", "expenses"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className="px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all"
            style={{
              backgroundColor: activeTab === t ? "#0B5B55" : "#FFFCF6",
              color: activeTab === t ? "#F6F1E8" : "#6C746F",
              border: activeTab === t ? "1px solid #0B5B55" : "1px solid #E2DDD2",
            }}
          >
            {t === "revenue" ? "Revenue" : "Expenses"}
          </button>
        ))}
      </div>

      {activeTab === "revenue" && (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            <StatCard label="Today's Income"       value={formatCurrency(props.todayIncome)}   accent="teal"  />
            <StatCard label="This Month Income"    value={formatCurrency(props.monthIncome)}   accent="teal"  />
            <StatCard label="This Month Expenses"  value={formatCurrency(props.monthExpenses)} accent="red"   />
            <StatCard label="Net Profit"           value={formatCurrency(netProfit)}           accent={netProfit >= 0 ? "green" : "red"} />
          </div>

          <div
            className="rounded-xl shadow-sm overflow-hidden"
            style={{ backgroundColor: "#FFFCF6", border: "1px solid #E2DDD2" }}
          >
            <div className="px-6 py-4" style={{ borderBottom: "1px solid #E2DDD2" }}>
              <h2 className="text-base font-bold" style={{ color: "#151817" }}>Recent Payments</h2>
              <p className="text-xs mt-0.5" style={{ color: "#6C746F" }}>
                Showing last {props.payments.length} transactions
              </p>
            </div>

            {props.payments.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm" style={{ color: "#6C746F" }}>No payments recorded yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ backgroundColor: "#F7F5EF", borderBottom: "1px solid #E2DDD2" }}>
                      {["Date", "Customer", "Method", "Amount"].map((h) => (
                        <th
                          key={h}
                          className={`px-6 py-3 text-xs font-semibold uppercase tracking-wide ${h === "Amount" ? "text-right" : "text-left"}`}
                          style={{ color: "#6C746F" }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {props.payments.map((p) => (
                      <tr key={p.id} style={{ borderBottom: "1px solid #F7F5EF" }}>
                        <td className="px-6 py-3 whitespace-nowrap" style={{ color: "#6C746F" }}>
                          {formatDate(p.createdAt)}
                        </td>
                        <td className="px-6 py-3 font-semibold" style={{ color: "#151817" }}>
                          {p.tab.customerName}
                        </td>
                        <td className="px-6 py-3 capitalize" style={{ color: "#6C746F" }}>
                          {p.method.toLowerCase()}
                        </td>
                        <td className="px-6 py-3 text-right font-bold tabular-nums" style={{ color: "#1D8A58" }}>
                          {formatCurrency(p.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === "expenses" && (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            <StatCard label="Today"      value={formatCurrency(props.todayExpenses)}   accent="teal" />
            <StatCard label="This Week"  value={formatCurrency(props.weekExpenses)}    accent="teal" />
            <StatCard label="This Month" value={formatCurrency(props.monthExpenses)}   accent="gray" />
            <StatCard label="Pending"    value={formatCurrency(props.pendingExpenses)} accent="red"  />
          </div>

          <AddExpenseForm />

          <div
            className="rounded-xl shadow-sm overflow-hidden"
            style={{ backgroundColor: "#FFFCF6", border: "1px solid #E2DDD2" }}
          >
            <div className="px-6 py-4" style={{ borderBottom: "1px solid #E2DDD2" }}>
              <h2 className="text-base font-bold" style={{ color: "#151817" }}>Expense History</h2>
              <p className="text-xs mt-0.5" style={{ color: "#6C746F" }}>
                Showing most recent {props.expenses.length} records
              </p>
            </div>

            {props.expenses.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm" style={{ color: "#6C746F" }}>No expenses recorded yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ backgroundColor: "#F7F5EF", borderBottom: "1px solid #E2DDD2" }}>
                      {["Date", "Category", "Description", "Amount", "Method", "Paid By", "Status"].map((h, i) => (
                        <th
                          key={h}
                          className={`px-6 py-3 text-xs font-semibold uppercase tracking-wide ${i === 3 ? "text-right" : "text-left"}`}
                          style={{ color: "#6C746F" }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {props.expenses.map((expense) => (
                      <tr key={expense.id} style={{ borderBottom: "1px solid #F7F5EF" }}>
                        <td className="px-6 py-3 whitespace-nowrap" style={{ color: "#6C746F" }}>
                          {formatDate(expense.date)}
                        </td>
                        <td className="px-6 py-3">
                          <span
                            className="text-xs capitalize px-2 py-0.5 rounded-full font-semibold"
                            style={{ backgroundColor: "rgba(5,100,97,0.08)", color: "#056461" }}
                          >
                            {expense.category.toLowerCase()}
                          </span>
                        </td>
                        <td className="px-6 py-3 max-w-xs truncate" style={{ color: "#151817" }}>
                          {expense.description}
                          {expense.notes && (
                            <span className="ml-1 text-xs" style={{ color: "#6C746F" }}>
                              — {expense.notes}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-3 text-right font-bold tabular-nums" style={{ color: "#C8443C" }}>
                          {formatCurrency(expense.amount)}
                        </td>
                        <td className="px-6 py-3 capitalize" style={{ color: "#6C746F" }}>
                          {expense.paymentMethod.toLowerCase()}
                        </td>
                        <td className="px-6 py-3" style={{ color: "#6C746F" }}>
                          {expense.paidBy.name}
                        </td>
                        <td className="px-6 py-3">
                          <StatusBadge status={expense.status as "PAID" | "PENDING" | "CANCELLED"} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
