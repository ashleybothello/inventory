import { useState } from "react";

const LOW_THRESHOLD = 5;

const initial = [
    { id: 1, name: "Notebooks", category: "Stationery", quantity: 12, unit: "pcs" },
    { id: 2, name: "Printer Paper", category: "Stationery", quantity: 3, unit: "reams" },
    { id: 3, name: "Pens", category: "Stationery", quantity: 45, unit: "pcs" },
    { id: 4, name: "Coffee", category: "Pantry", quantity: 2, unit: "kg" },
    { id: 5, name: "Sticky Notes", category: "Stationery", quantity: 4, unit: "packs" },
];

export default function InventoryTracker() {
    const [items, setItems] = useState([
        ...initial,
        { id: 6, name: "Tea", category: "Pantry", quantity: 0, unit: "boxes" },
        { id: 7, name: "Sugar", category: "Pantry", quantity: 1, unit: "kg" },
        { id: 8, name: "Snacks", category: "Pantry", quantity: 8, unit: "packs" },
    ]);
    const [name, setName] = useState("");
    const [category, setCategory] = useState("General");
    const [quantity, setQuantity] = useState("");
    const [unit, setUnit] = useState("pcs");
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("All");
    const [pos, setPos] = useState({ x: 0, y: 0 });

    const lowStock = items.filter(i => i.quantity > 0 && i.quantity <= LOW_THRESHOLD);
    const outOfStock = items.filter(i => i.quantity === 0);
    const categories = ["All", ...new Set(items.map(i => i.category))];
    const filtered = filter === "All" ? items : items.filter(i => i.category === filter);

    const addItem = () => {
        if (!name.trim()) { setError("Enter item name."); return; }
        const qty = parseInt(quantity);
        if (isNaN(qty) || qty < 0) { setError("Enter valid quantity."); return; }
        setError("");
        setItems(p => [...p, { id: Date.now(), name: name.trim(), category, quantity: qty, unit }]);
        setName(""); setQuantity("");
    };

    const updateQty = (id, delta) => {
        setItems(p => p.map(i => i.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i));
    };

    const restock = (id) => {
        updateQty(id, 10);
    };

    const handleMouseMove = (e) => {
        const { clientX, clientY } = e;
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        // Calculate tilt
        const rotateX = ((clientY - centerY) / centerY) * -2; // max 2deg
        const rotateY = ((clientX - centerX) / centerX) * 2;
        setPos({ x: clientX, y: clientY, rotateX, rotateY });
    };

    return (
        <div style={{ ...s.root, background: `radial-gradient(800px circle at ${pos.x}px ${pos.y}px, rgba(139, 92, 246, 0.15), transparent 40%), #090318` }} onMouseMove={handleMouseMove}>
            <style>{css}</style>
            <div style={{ ...s.container, transform: `perspective(1000px) rotateX(${pos.rotateX}deg) rotateY(${pos.rotateY}deg)` }}>
                <header style={s.header}>
                    <div style={{ ...s.logo, background: "linear-gradient(135deg,#d946ef,#8b5cf6)" }}>🚀</div>
                    <div>
                        <h1 style={s.title}>Inventory Cosmos</h1>
                        <p style={s.sub}>Manage your stock levels</p>
                    </div>
                </header>

                <div style={s.statRow}>
                    <StatCard label="Total Items" value={items.length} color="#d946ef" />
                    <StatCard label="Low Stock" value={lowStock.length} color="#f43f5e" />
                    <StatCard label="Out of Stock" value={outOfStock.length} color="#ef4444" alert={outOfStock.length > 0} />
                    <StatCard label="Categories" value={categories.length - 1} color="#f59e0b" />
                </div>

                {outOfStock.length > 0 && (
                    <div style={s.alertBox}>
                        <div style={s.alertTitle}>🚨 Out of Stock Alert</div>
                        <div style={s.alertItems}>
                            {outOfStock.map(i => (
                                <div key={i.id} style={s.alertItem}>
                                    <span>{i.name}</span>
                                    <button style={s.restockBtn} onClick={() => restock(i.id)}>+10 Restock</button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div style={s.grid}>
                    <div style={s.panel}>
                        <h2 style={s.panelTitle}>Add New Item</h2>
                        {error && <div style={s.error}>{error}</div>}
                        <input style={s.input} value={name} onChange={e => setName(e.target.value)} placeholder="Item Name" />
                        <div style={s.row2}>
                            <input style={s.input} value={category} onChange={e => setCategory(e.target.value)} placeholder="Category" />
                            <input style={s.input} type="number" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="Qty" />
                            <input style={s.input} value={unit} onChange={e => setUnit(e.target.value)} placeholder="Unit" />
                        </div>
                        <button style={s.btn} className="t-btn" onClick={addItem}>Add to Inventory</button>
                    </div>

                    <div style={s.panel}>
                        <div style={s.filterRow}>
                            <h2 style={s.panelTitle}>Inventory <span style={s.badge}>{filtered.length}</span></h2>
                            <div style={s.filters}>
                                {categories.map(c => (
                                    <button key={c} style={{ ...s.filterBtn, borderColor: filter === c ? "#d946ef" : "transparent", background: filter === c ? "#d946ef20" : "transparent", color: filter === c ? "#d946ef" : "#6b7280" }} onClick={() => setFilter(c)}>{c}</button>
                                ))}
                            </div>
                        </div>
                        <ul style={s.list}>
                            {filtered.map(item => {
                                const isLow = item.quantity > 0 && item.quantity <= LOW_THRESHOLD;
                                const isOOS = item.quantity === 0;
                                const progress = Math.min(100, (item.quantity / 50) * 100);
                                return (
                                    <li key={item.id} style={{ ...s.item, borderColor: isOOS ? "#ef444450" : isLow ? "#f43f5e30" : "#1f2937" }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={s.itemTitle}>{item.name}
                                                {isLow && <span style={{ ...s.statusBadge, color: "#f43f5e", background: "#f43f5e20" }}>LOW</span>}
                                                {isOOS && <span style={{ ...s.statusBadge, color: "#ef4444", background: "#ef444420" }}>EMPTY</span>}
                                            </div>
                                            <div style={s.itemSub}>{item.category}</div>
                                            <div style={s.progressBg}><div style={{ ...s.progressFill, width: `${progress}%`, background: isOOS ? "#ef4444" : isLow ? "#f43f5e" : "#8b5cf6" }}></div></div>
                                        </div>
                                        <div style={s.qtyControls}>
                                            <button style={s.qtyBtn} className="t-qty" onClick={() => updateQty(item.id, -1)}>−</button>
                                            <span style={{ ...s.qtyNum, color: isOOS ? "#ef4444" : isLow ? "#f43f5e" : "#e8e6e1" }}>{item.quantity} <span style={s.unit}>{item.unit}</span></span>
                                            <button style={s.qtyBtn} className="t-qty" onClick={() => updateQty(item.id, 1)}>+</button>
                                        </div>
                                        <button style={s.del} className="t-del" onClick={() => setItems(p => p.filter(x => x.id !== item.id))}>×</button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, color, alert }) {
    return (
        <div style={{ ...s.statCard, borderColor: alert ? color : "#1f2937", boxShadow: alert ? `0 0 15px ${color}20` : "none" }}>
            <span style={s.statLabel}>{label}</span>
            <span style={{ ...s.statVal, color }}>{value}</span>
        </div>
    );
}

const s = {
    root: { minHeight: "100vh", color: "#f3f4f6", fontFamily: "'DM Mono',monospace", display: "flex", justifyContent: "center", overflow: "hidden" },
    container: { width: "100%", maxWidth: 1200, padding: "40px", transition: "transform 0.1s ease-out" },
    header: { display: "flex", alignItems: "center", gap: 16, marginBottom: 32 },
    logo: { width: 52, height: 52, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, boxShadow: "0 4px 20px #8b5cf640" },
    title: { margin: 0, fontSize: 32, fontWeight: 700, background: "linear-gradient(90deg,#d946ef,#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.03em" },
    sub: { margin: 0, fontSize: 12, color: "#9ca3af", letterSpacing: "0.2em", textTransform: "uppercase" },
    statRow: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 },
    statCard: { background: "#11182780", border: "1px solid #1f2937", borderRadius: 16, padding: "20px", backdropFilter: "blur(10px)" },
    statLabel: { display: "block", fontSize: 11, color: "#9ca3af", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 },
    statVal: { fontSize: 32, fontWeight: 700 },
    alertBox: { background: "#ef444410", border: "1px solid #ef444430", borderRadius: 16, padding: "16px 20px", marginBottom: 24, animation: "pulse 2s infinite" },
    alertTitle: { color: "#ef4444", fontWeight: 700, textTransform: "uppercase", fontSize: 12, marginBottom: 12, letterSpacing: "0.1em" },
    alertItems: { display: "flex", gap: 12, flexWrap: "wrap" },
    alertItem: { display: "flex", alignItems: "center", gap: 12, background: "#090318", padding: "6px 6px 6px 14px", borderRadius: 30, border: "1px solid #ef444440" },
    restockBtn: { background: "#ef4444", color: "white", border: "none", borderRadius: 20, padding: "6px 12px", fontSize: 11, fontWeight: 700, cursor: "pointer" },
    grid: { display: "grid", gridTemplateColumns: "300px 1fr", gap: 24 },
    panel: { background: "#11182760", border: "1px solid #1f2937", borderRadius: 20, padding: "24px", display: "flex", flexDirection: "column", gap: 16, backdropFilter: "blur(10px)" },
    panelTitle: { margin: "0 0 8px", fontSize: 13, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#d1d5db", display: "flex", alignItems: "center", gap: 10 },
    row2: { display: "grid", gridTemplateColumns: "1fr 0.8fr 0.8fr", gap: 10 },
    badge: { background: "#8b5cf620", color: "#8b5cf6", borderRadius: 20, padding: "2px 8px", fontSize: 11 },
    filterRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
    filters: { display: "flex", gap: 8 },
    filterBtn: { borderRadius: 20, padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", border: "1px solid", fontWeight: 600 },
    input: { background: "#030712", border: "1px solid #374151", borderRadius: 10, padding: "12px", color: "#f3f4f6", fontSize: 13, fontFamily: "inherit", outline: "none", width: "100%" },
    btn: { background: "linear-gradient(135deg,#d946ef,#8b5cf6)", color: "white", border: "none", borderRadius: 12, padding: "14px", fontSize: 14, fontWeight: 700, cursor: "pointer", marginTop: 8, boxShadow: "0 4px 15px #d946ef40" },
    error: { background: "#ef444415", border: "1px solid #ef444440", borderRadius: 8, padding: "10px", fontSize: 12, color: "#ef4444" },
    list: { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10, maxHeight: 480, overflowY: "auto" },
    item: { display: "flex", alignItems: "center", gap: 16, background: "#1f293740", borderRadius: 14, padding: "16px", border: "1px solid" },
    itemTitle: { fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 10 },
    statusBadge: { borderRadius: 4, padding: "2px 6px", fontSize: 10, fontWeight: 800, letterSpacing: "0.05em" },
    itemSub: { fontSize: 11, color: "#9ca3af", marginTop: 4 },
    progressBg: { height: 4, background: "#374151", borderRadius: 2, marginTop: 10, overflow: "hidden" },
    progressFill: { height: "100%", borderRadius: 2, transition: "width 0.3s ease, background 0.3s ease" },
    qtyControls: { display: "flex", alignItems: "center", gap: 10 },
    qtyBtn: { background: "#374151", border: "none", color: "#f3f4f6", borderRadius: 8, width: 32, height: 32, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
    qtyNum: { fontSize: 16, fontWeight: 700, minWidth: 70, textAlign: "center" },
    unit: { fontSize: 11, color: "#9ca3af", fontWeight: 400, marginLeft: 2 },
    del: { background: "transparent", border: "1px solid #ef444440", color: "#ef4444", borderRadius: 8, width: 32, height: 32, fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;700&display=swap');
  * { box-sizing: border-box; }
  body { margin: 0; background: #090318; }
  .t-input:focus { border-color: #d946ef !important; box-shadow: 0 0 0 2px #d946ef20; }
  .t-btn:hover { transform: translateY(-1px); filter: brightness(1.1); }
  .t-del:hover { background: #ef444420; }
  .t-qty:hover { background: #4b5563 !important; }
  ul::-webkit-scrollbar { width: 4px; }
  ul::-webkit-scrollbar-thumb { background: #4b5563; borderRadius: 4px; }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.8; } }
`;
