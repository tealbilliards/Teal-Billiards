"use client";

import { useState, useEffect, useCallback } from "react";
import Button from "@/components/Button";
import StatusBadge from "@/components/StatusBadge";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
}

interface TabItemData {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface TabData {
  id: string;
  customerName: string;
  status: "OPEN" | "HELD";
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  items: TabItemData[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORY_FILTERS = [
  { value: "ALL",        label: "All" },
  { value: "TABLE_TIME", label: "Table Time" },
  { value: "DRINKS",     label: "Drinks" },
  { value: "SNACKS",     label: "Snacks" },
  { value: "OTHER",      label: "Other" },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function CashierView() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showManage, setShowManage] = useState(false);
  const [editProductId, setEditProductId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", price: "", category: "" });
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProductForm, setNewProductForm] = useState({ name: "", price: "", category: "DRINKS" });
  const [tabs, setTabs] = useState<TabData[]>([]);
  const [selectedTabId, setSelectedTabId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [newTabName, setNewTabName] = useState("");
  const [showNewTabInput, setShowNewTabInput] = useState(false);
  const [discountInput, setDiscountInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedTab = tabs.find((t) => t.id === selectedTabId) ?? null;

  // ─── Fetch tabs on mount ───────────────────────────────────────────────────
  const fetchTabs = useCallback(async () => {
    const res = await fetch("/api/tabs");
    if (res.ok) {
      const data = await res.json();
      setTabs(data.tabs);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTabs();
  }, [fetchTabs]);

  const fetchProducts = useCallback(async () => {
    const res = await fetch("/api/products");
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProducts();
  }, [fetchProducts]);

  // ─── Helpers ──────────────────────────────────────────────────────────────
  function updateTabInList(updated: TabData) {
    setTabs((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  async function post(url: string, body?: object) {
    setError(null);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong");
      return null;
    }
    return res.json();
  }

  // ─── Create tab ───────────────────────────────────────────────────────────
  async function handleCreateTab() {
    if (!newTabName.trim()) return;
    setLoading(true);
    const data = await post("/api/tabs", { customerName: newTabName.trim() });
    setLoading(false);
    if (data) {
      setTabs((prev) => [...prev, data.tab]);
      setSelectedTabId(data.tab.id);
      setNewTabName("");
      setShowNewTabInput(false);
      setDiscountInput("");
    }
  }

  // ─── Add product to tab ───────────────────────────────────────────────────
  async function handleAddProduct(product: Product) {
    if (!selectedTabId) {
      setError("Select or create a tab first.");
      return;
    }
    setLoading(true);
    const data = await post(`/api/tabs/${selectedTabId}/items`, {
      productId: product.id,
      name: product.name,
      unitPrice: product.price,
      quantity: 1,
    });
    setLoading(false);
    if (data) updateTabInList(data.tab);
  }

  // ─── Update item quantity ─────────────────────────────────────────────────
  async function handleUpdateQty(itemId: string, quantity: number) {
    if (!selectedTabId) return;
    if (quantity < 1) {
      await handleRemoveItem(itemId);
      return;
    }
    const res = await fetch(`/api/tabs/${selectedTabId}/items/${itemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    if (res.ok) {
      const data = await res.json();
      updateTabInList(data.tab);
    }
  }

  // ─── Remove item ──────────────────────────────────────────────────────────
  async function handleRemoveItem(itemId: string) {
    if (!selectedTabId) return;
    const res = await fetch(`/api/tabs/${selectedTabId}/items/${itemId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = await res.json();
      updateTabInList(data.tab);
    }
  }

  // ─── Hold tab ─────────────────────────────────────────────────────────────
  async function handleHold() {
    if (!selectedTabId) return;
    const data = await post(`/api/tabs/${selectedTabId}/hold`);
    if (data) {
      updateTabInList(data.tab);
      setSelectedTabId(null);
      setDiscountInput("");
    }
  }

  // ─── Pay tab ──────────────────────────────────────────────────────────────
  async function handlePay(method: "CASH" | "CARD") {
    if (!selectedTabId || !selectedTab) return;
    if (selectedTab.items.length === 0) {
      setError("Cannot pay an empty tab.");
      return;
    }
    const discountValue = parseFloat(discountInput) || 0;
    const finalTotal = Math.max(0, selectedTab.subtotal - discountValue);
    if (!confirm(`Confirm payment of IQD ${Math.round(finalTotal).toLocaleString()} by ${method}?`)) return;

    setLoading(true);
    const data = await post(`/api/tabs/${selectedTabId}/pay`, {
      method,
      discount: discountValue,
      tax: 0,
    });
    setLoading(false);
    if (data) {
      setTabs((prev) => prev.filter((t) => t.id !== selectedTabId));
      setSelectedTabId(null);
      setDiscountInput("");
    }
  }

  // ─── Product management ──────────────────────────────────────────────────
  async function handleCreateProduct() {
    const price = parseFloat(newProductForm.price);
    if (!newProductForm.name.trim() || isNaN(price) || price < 0) return;
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newProductForm.name.trim(), price, category: newProductForm.category }),
    });
    if (res.ok) {
      setNewProductForm({ name: "", price: "", category: "DRINKS" });
      setShowAddProduct(false);
      await fetchProducts();
    }
  }

  async function handleSaveEdit(id: string) {
    const price = parseFloat(editForm.price);
    if (!editForm.name.trim() || isNaN(price) || price < 0) return;
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editForm.name.trim(), price, category: editForm.category }),
    });
    if (res.ok) {
      setEditProductId(null);
      await fetchProducts();
    }
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm("Remove this product from the menu?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }

  // ─── Derived values ───────────────────────────────────────────────────────
  const discountValue = parseFloat(discountInput) || 0;
  const subtotal = selectedTab?.subtotal ?? 0;
  const displayTotal = Math.max(0, subtotal - discountValue);

  const filteredProducts =
    categoryFilter === "ALL"
      ? products
      : products.filter((p) => p.category === categoryFilter);

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="flex gap-4" style={{ height: "calc(100vh - 8rem)" }}>
      {/* ── Left panel ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3 w-3/5 min-w-0 overflow-hidden">

        {/* Category filters */}
        {!showManage && (
          <div className="flex gap-2 flex-wrap shrink-0">
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategoryFilter(cat.value)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer"
                style={{
                  backgroundColor: categoryFilter === cat.value ? "#0B5B55" : "#FFFCF6",
                  color: categoryFilter === cat.value ? "#F6F1E8" : "#6C746F",
                  border: categoryFilter === cat.value ? "1px solid #0B5B55" : "1px solid #E2DDD2",
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div
            className="shrink-0 rounded-lg px-4 py-2"
            style={{ backgroundColor: "rgba(200,68,60,0.08)", border: "1px solid rgba(200,68,60,0.2)" }}
          >
            <p className="text-xs" style={{ color: "#C8443C" }}>{error}</p>
          </div>
        )}

        {/* Product grid / Manage panel */}
        <div
          className="flex-1 overflow-y-auto rounded-xl shadow-sm p-4 min-h-0"
          style={{ backgroundColor: "#FFFCF6", border: "1px solid #E2DDD2" }}
        >
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: "#6C746F" }}>
              {showManage ? "Manage Products" : "Products — click to add to bill"}
            </p>
            <button
              onClick={() => { setShowManage(!showManage); setEditProductId(null); setShowAddProduct(false); }}
              className="text-xs font-semibold hover:underline"
              style={{ color: "#056461" }}
            >
              {showManage ? "← Back" : "Manage"}
            </button>
          </div>

          {!showManage ? (
            filteredProducts.length === 0 ? (
              <p className="text-sm py-8 text-center" style={{ color: "#6C746F" }}>
                No products in this category.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {filteredProducts.map((product) => (
                  <button
                    key={product.id}
                    onClick={() => handleAddProduct(product)}
                    disabled={loading}
                    title={!selectedTabId ? "Select or create a tab first" : `Add ${product.name}`}
                    className="flex flex-col items-start p-3 rounded-lg text-left transition-all duration-150"
                    style={{
                      backgroundColor: !selectedTabId ? "#F7F5EF" : "#FFFCF6",
                      border: "1px solid #E2DDD2",
                      opacity: !selectedTabId ? 0.5 : 1,
                      cursor: !selectedTabId ? "not-allowed" : "pointer",
                    }}
                  >
                    <span className="text-sm font-semibold leading-tight line-clamp-2" style={{ color: "#151817" }}>
                      {product.name}
                    </span>
                    <span className="text-xs font-bold mt-1.5 tabular-nums" style={{ color: "#056461" }}>
                      IQD {product.price.toLocaleString()}
                    </span>
                  </button>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-2">
              {/* Add product form */}
              {!showAddProduct ? (
                <button
                  onClick={() => setShowAddProduct(true)}
                  className="w-full text-sm py-2 rounded-lg font-semibold"
                  style={{ border: "1px dashed #0B5B55", color: "#0B5B55", backgroundColor: "transparent" }}
                >
                  + Add New Product
                </button>
              ) : (
                <div className="flex flex-col gap-2 p-3 rounded-lg" style={{ border: "1px solid #E2DDD2", backgroundColor: "#F7F5EF" }}>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Product name"
                      value={newProductForm.name}
                      onChange={(e) => setNewProductForm((p) => ({ ...p, name: e.target.value }))}
                      className="flex-1 text-sm rounded-lg px-3 py-1.5 focus:outline-none"
                      style={{ border: "1px solid #E2DDD2", backgroundColor: "#FFFCF6", color: "#151817" }}
                    />
                    <input
                      type="number"
                      placeholder="Price"
                      min="0"
                      step="1"
                      value={newProductForm.price}
                      onChange={(e) => setNewProductForm((p) => ({ ...p, price: e.target.value }))}
                      className="w-24 text-sm rounded-lg px-3 py-1.5 focus:outline-none tabular-nums"
                      style={{ border: "1px solid #E2DDD2", backgroundColor: "#FFFCF6", color: "#151817" }}
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={newProductForm.category}
                      onChange={(e) => setNewProductForm((p) => ({ ...p, category: e.target.value }))}
                      className="flex-1 text-sm rounded-lg px-3 py-1.5 focus:outline-none"
                      style={{ border: "1px solid #E2DDD2", backgroundColor: "#FFFCF6", color: "#151817" }}
                    >
                      {CATEGORY_FILTERS.filter((c) => c.value !== "ALL").map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                    <Button size="sm" onClick={handleCreateProduct}>Add</Button>
                    <Button size="sm" variant="ghost" onClick={() => setShowAddProduct(false)}>✕</Button>
                  </div>
                </div>
              )}

              {/* Product list */}
              {products.map((product) => (
                <div key={product.id} className="rounded-lg" style={{ border: "1px solid #E2DDD2" }}>
                  {editProductId === product.id ? (
                    <div className="flex flex-col gap-2 p-3" style={{ backgroundColor: "#F7F5EF", borderRadius: "0.5rem" }}>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                          className="flex-1 text-sm rounded-lg px-3 py-1.5 focus:outline-none"
                          style={{ border: "1px solid #E2DDD2", backgroundColor: "#FFFCF6", color: "#151817" }}
                        />
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={editForm.price}
                          onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))}
                          className="w-24 text-sm rounded-lg px-3 py-1.5 focus:outline-none tabular-nums"
                          style={{ border: "1px solid #E2DDD2", backgroundColor: "#FFFCF6", color: "#151817" }}
                        />
                      </div>
                      <div className="flex gap-2">
                        <select
                          value={editForm.category}
                          onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))}
                          className="flex-1 text-sm rounded-lg px-3 py-1.5 focus:outline-none"
                          style={{ border: "1px solid #E2DDD2", backgroundColor: "#FFFCF6", color: "#151817" }}
                        >
                          {CATEGORY_FILTERS.filter((c) => c.value !== "ALL").map((c) => (
                            <option key={c.value} value={c.value}>{c.label}</option>
                          ))}
                        </select>
                        <Button size="sm" onClick={() => handleSaveEdit(product.id)}>Save</Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditProductId(null)}>✕</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between px-3 py-2.5">
                      <div>
                        <p className="text-sm font-semibold" style={{ color: "#151817" }}>{product.name}</p>
                        <p className="text-xs tabular-nums" style={{ color: "#056461" }}>IQD {product.price.toLocaleString()}</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setEditProductId(product.id);
                            setEditForm({ name: product.name, price: String(product.price), category: product.category });
                          }}
                          className="text-xs px-2 py-1 rounded font-semibold"
                          style={{ color: "#056461", backgroundColor: "rgba(5,100,97,0.08)" }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-xs px-2 py-1 rounded font-semibold"
                          style={{ color: "#C8443C", backgroundColor: "rgba(200,68,60,0.08)" }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Open tabs list */}
        <div
          className="shrink-0 h-52 rounded-xl shadow-sm p-4 overflow-y-auto"
          style={{ backgroundColor: "#FFFCF6", border: "1px solid #E2DDD2" }}
        >
          <div className="flex items-center justify-between mb-3">
            <p
              className="text-xs uppercase tracking-widest font-semibold"
              style={{ color: "#6C746F" }}
            >
              Open Tabs ({tabs.length})
            </p>
            <button
              onClick={() => {
                setShowNewTabInput(!showNewTabInput);
                setError(null);
              }}
              className="text-xs font-semibold hover:underline"
              style={{ color: "#056461" }}
            >
              + New Tab
            </button>
          </div>

          {showNewTabInput && (
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newTabName}
                onChange={(e) => setNewTabName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreateTab()}
                placeholder="Customer name"
                autoFocus
                className="flex-1 text-sm rounded-lg px-3 py-1.5 focus:outline-none"
                style={{ border: "1px solid #E2DDD2", backgroundColor: "#F7F5EF", color: "#151817" }}
              />
              <Button
                size="sm"
                onClick={handleCreateTab}
                disabled={!newTabName.trim() || loading}
              >
                Create
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setShowNewTabInput(false);
                  setNewTabName("");
                }}
              >
                ✕
              </Button>
            </div>
          )}

          {tabs.length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color: "#6C746F" }}>
              No open tabs. Click &quot;+ New Tab&quot; to create one.
            </p>
          ) : (
            <div className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setSelectedTabId(tab.id);
                    setDiscountInput(tab.discount > 0 ? String(tab.discount) : "");
                    setError(null);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-150 cursor-pointer"
                  style={{
                    backgroundColor: selectedTabId === tab.id ? "#0B5B55" : "transparent",
                    color: selectedTabId === tab.id ? "#F6F1E8" : "#151817",
                  }}
                >
                  <span className="font-semibold truncate">{tab.customerName}</span>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <span
                      className="text-xs tabular-nums"
                      style={{ color: selectedTabId === tab.id ? "rgba(246,241,232,0.65)" : "#6C746F" }}
                    >
                      {tab.items.length} item{tab.items.length !== 1 ? "s" : ""}
                      {" · "}IQD {tab.subtotal.toLocaleString()}
                    </span>
                    {tab.status === "HELD" && (
                      <span
                        className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
                        style={{ backgroundColor: "rgba(46,111,158,0.12)", color: "#2E6F9E" }}
                      >
                        HELD
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Right panel — Bill ──────────────────────────────────────────────── */}
      <div
        className="w-2/5 min-w-64 flex flex-col rounded-xl shadow-sm overflow-hidden"
        style={{ backgroundColor: "#FFFCF6", border: "1px solid #E2DDD2" }}
      >
        {!selectedTab ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
              style={{ backgroundColor: "#F7F5EF", border: "1px solid #E2DDD2" }}
            >
              <span className="text-2xl font-light" style={{ color: "#6C746F" }}>IQD</span>
            </div>
            <p className="font-bold" style={{ color: "#151817" }}>No tab selected</p>
            <p className="text-xs mt-1 leading-relaxed" style={{ color: "#6C746F" }}>
              Select an existing tab from the list<br />
              or create a new one to get started.
            </p>
          </div>
        ) : (
          <>
            {/* Bill header */}
            <div
              className="px-5 py-4 shrink-0"
              style={{ borderBottom: "1px solid #E2DDD2" }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className="text-xs uppercase tracking-widest font-semibold"
                    style={{ color: "#6C746F" }}
                  >
                    Current Bill
                  </p>
                  <p className="text-lg font-bold mt-0.5" style={{ color: "#151817" }}>
                    {selectedTab.customerName}
                  </p>
                </div>
                <StatusBadge status={selectedTab.status} />
              </div>
            </div>

            {/* Items list */}
            <div className="flex-1 overflow-y-auto px-5 py-3 min-h-0">
              {selectedTab.items.length === 0 ? (
                <p className="text-sm text-center py-10" style={{ color: "#6C746F" }}>
                  No items yet. Click a product to add it.
                </p>
              ) : (
                <div className="space-y-1">
                  {selectedTab.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 py-2"
                      style={{ borderBottom: "1px solid #F7F5EF" }}
                    >
                      {/* Name + price */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: "#151817" }}>
                          {item.name}
                        </p>
                        <p className="text-xs" style={{ color: "#6C746F" }}>
                          IQD {item.unitPrice.toLocaleString()} each
                        </p>
                      </div>

                      {/* Qty controls */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleUpdateQty(item.id, item.quantity - 1)}
                          className="w-6 h-6 rounded flex items-center justify-center text-sm font-bold leading-none transition-colors"
                          style={{ border: "1px solid #E2DDD2", color: "#6C746F" }}
                        >
                          −
                        </button>
                        <span
                          className="w-6 text-center text-sm font-bold tabular-nums"
                          style={{ color: "#151817" }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                          className="w-6 h-6 rounded flex items-center justify-center text-sm font-bold leading-none transition-colors"
                          style={{ border: "1px solid #E2DDD2", color: "#6C746F" }}
                        >
                          +
                        </button>
                      </div>

                      {/* Item total */}
                      <span
                        className="text-sm font-bold w-20 text-right tabular-nums shrink-0"
                        style={{ color: "#151817" }}
                      >
                        IQD {item.total.toLocaleString()}
                      </span>

                      {/* Remove */}
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="shrink-0 ml-1 text-xs font-bold transition-colors"
                        style={{ color: "#E2DDD2" }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#C8443C"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "#E2DDD2"; }}
                        title="Remove item"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Totals */}
            <div
              className="px-5 py-3 space-y-2 shrink-0"
              style={{ borderTop: "1px solid #E2DDD2" }}
            >
              <div className="flex justify-between text-sm" style={{ color: "#6C746F" }}>
                <span>Subtotal</span>
                <span className="tabular-nums">IQD {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm" style={{ color: "#6C746F" }}>
                <span>Discount</span>
                <div className="flex items-center gap-1">
                  <span className="text-xs" style={{ color: "#6C746F" }}>IQD</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={discountInput}
                    onChange={(e) => setDiscountInput(e.target.value)}
                    placeholder="0"
                    className="w-24 text-right text-sm rounded-lg px-2 py-1 focus:outline-none tabular-nums"
                    style={{ border: "1px solid #E2DDD2", backgroundColor: "#F7F5EF", color: "#151817" }}
                  />
                </div>
              </div>
              <div
                className="flex justify-between text-base font-bold pt-2"
                style={{ borderTop: "1px solid #E2DDD2", color: "#151817" }}
              >
                <span>Total</span>
                <span className="tabular-nums" style={{ color: "#056461" }}>
                  IQD {Math.round(displayTotal).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div
              className="px-5 py-4 space-y-2 shrink-0"
              style={{ borderTop: "1px solid #E2DDD2" }}
            >
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => handlePay("CASH")}
                  disabled={loading || selectedTab.items.length === 0}
                >
                  Pay Cash
                </Button>
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => handlePay("CARD")}
                  disabled={loading || selectedTab.items.length === 0}
                >
                  Pay Card
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  className="flex-1"
                  style={{ color: "#C9871A" }}
                  onClick={handleHold}
                  disabled={loading}
                >
                  Hold Tab
                </Button>
                <Button
                  variant="ghost"
                  className="flex-1"
                  style={{ color: "#E2DDD2" }}
                  disabled
                  title="Print receipt — coming soon"
                >
                  Print Receipt
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
