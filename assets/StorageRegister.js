import { i as loadReact, l as getDefaultExport, r as jsxRuntime } from "./utils-fF95r_SJ.js";
import { t as PageHeader } from "./PageHeader-BnBlK87q.js";
import { t as Button } from "./button-C0BH7B6h.js";
import { n as useAuth } from "./index-A159RRyL.js";

const jsx = jsxRuntime();
const React = getDefaultExport(loadReact(), 1);
const STORAGE_KEY = "CNG_STORAGE_REGISTER_V2";

const DEFAULT_HUBS = [
  {
    id: "hub_amuru",
    hub: "Amuru",
    capacity_mt: 150,
    stock_received_mt: 0,
    stock_released_mt: 0,
    charge_rate_ugx_mt_mo: 0,
    custodian: "Local Store Custodian (Pending Lease)",
    lease_status: "Pending Lease & UWRSA Clearance",
    paid_storage_gated: true,
    notes: "Pre-clearance physical observation logging only; commercial paid storage disabled.",
  },
  {
    id: "hub_pajule",
    hub: "Pajule",
    capacity_mt: 100,
    stock_received_mt: 0,
    stock_released_mt: 0,
    charge_rate_ugx_mt_mo: 0,
    custodian: "Pajule Hub Storekeeper (Pending Lease)",
    lease_status: "Pending Lease & UWRSA Clearance",
    paid_storage_gated: true,
    notes: "Pre-clearance physical observation logging only; commercial paid storage disabled.",
  },
];

function loadHubs() {
  if (typeof window === "undefined" || !window.localStorage) return DEFAULT_HUBS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_HUBS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_HUBS;
  } catch {
    return DEFAULT_HUBS;
  }
}

export function computeAvailableSpaceMt(hub) {
  const cap = Math.max(0, Number(hub?.capacity_mt) || 0);
  const rec = Math.max(0, Number(hub?.stock_received_mt) || 0);
  const rel = Math.max(0, Number(hub?.stock_released_mt) || 0);
  const netHeld = Math.max(0, rec - rel);
  return Math.max(0, cap - netHeld);
}

export default function StorageRegisterPage() {
  const { user: authUser } = useAuth();
  const isAdmin = authUser?.role === "admin";
  const [hubs, setHubs] = React.useState(loadHubs);

  const updateHub = (id, patch) => {
    setHubs((prev) => {
      const next = prev.map((h) => (h.id === id ? { ...h, ...patch, paid_storage_gated: true } : h));
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        }
      } catch {}
      return next;
    });
  };

  return jsx.jsxs("div", {
    className: "space-y-6",
    children: [
      jsx.jsx(PageHeader, {
        eyebrow: "Storage Register",
        title: "Amuru & Pajule Storage Register",
        description: "Pre-clearance hub capacity, stock received/released tracking, and UWRSA licensing gate status.",
      }),

      jsx.jsxs("div", {
        role: "alert",
        className: "rounded-xl border-2 border-amber-400 bg-amber-50 dark:bg-amber-950/40 p-4 text-amber-950 dark:text-amber-100 space-y-1",
        children: [
          jsx.jsx("div", {
            className: "text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300",
            children: "GATED / HOLD — PENDING LEASE & UWRSA CLEARANCE",
          }),
          jsx.jsx("p", {
            className: "text-xs leading-relaxed",
            children:
              "Paid storage revenue and commercial warehouse billing at Amuru and Pajule are strictly locked under management HOLD until formal lease execution and Uganda Warehouse Receipt System Authority (UWRSA) clearance are completed.",
          }),
        ],
      }),

      jsx.jsx("div", {
        className: "grid gap-5 lg:grid-cols-2",
        children: hubs.map((h) => {
          const availableMt = computeAvailableSpaceMt(h);
          const netStockMt = Math.max(0, (Number(h.stock_received_mt) || 0) - (Number(h.stock_released_mt) || 0));
          return jsx.jsxs(
            "div",
            {
              className: "panel p-5 space-y-4 border border-border rounded-xl",
              children: [
                jsx.jsxs("div", {
                  className: "flex flex-wrap items-center justify-between gap-2",
                  children: [
                    jsx.jsxs("div", {
                      children: [
                        jsx.jsxs("h2", { className: "text-xl font-semibold", children: [h.hub, " Hub"] }),
                        jsx.jsx("div", { className: "text-xs text-muted-foreground", children: h.lease_status }),
                      ],
                    }),
                    jsx.jsx("span", {
                      className: "rounded-full border border-red-300 bg-red-100 text-red-800 px-2.5 py-0.5 text-[10px] font-bold uppercase",
                      children: "LOCKED — GATED / HOLD",
                    }),
                  ],
                }),

                jsx.jsxs("div", {
                  className: "grid grid-cols-3 gap-3 text-xs",
                  children: [
                    jsx.jsxs("div", {
                      className: "rounded-lg border border-border bg-secondary/30 p-3",
                      children: [
                        jsx.jsx("span", { className: "text-muted-foreground block", children: "Capacity" }),
                        jsx.jsxs("span", { className: "font-mono font-semibold text-sm", children: [h.capacity_mt, " MT"] }),
                      ],
                    }),
                    jsx.jsxs("div", {
                      className: "rounded-lg border border-border bg-secondary/30 p-3",
                      children: [
                        jsx.jsx("span", { className: "text-muted-foreground block", children: "Available Space" }),
                        jsx.jsxs("span", {
                          className: "font-mono font-semibold text-sm text-emerald-700 dark:text-emerald-400",
                          children: [availableMt.toFixed(1), " MT"],
                        }),
                      ],
                    }),
                    jsx.jsxs("div", {
                      className: "rounded-lg border border-border bg-secondary/30 p-3",
                      children: [
                        jsx.jsx("span", { className: "text-muted-foreground block", children: "Net Stock Held" }),
                        jsx.jsxs("span", { className: "font-mono font-semibold text-sm", children: [netStockMt.toFixed(1), " MT"] }),
                      ],
                    }),
                  ],
                }),

                jsx.jsxs("div", {
                  className: "grid gap-3 sm:grid-cols-2 text-xs",
                  children: [
                    jsx.jsxs("label", {
                      className: "block",
                      children: [
                        jsx.jsx("span", { className: "text-muted-foreground block mb-1", children: "Capacity (MT)" }),
                        jsx.jsx("input", {
                          type: "number",
                          step: "1",
                          className: "w-full rounded border border-border bg-background px-2.5 py-1.5 font-mono text-xs",
                          value: h.capacity_mt,
                          onChange: (ev) => updateHub(h.id, { capacity_mt: Math.max(0, Number(ev.target.value) || 0) }),
                        }),
                      ],
                    }),
                    jsx.jsxs("label", {
                      className: "block",
                      children: [
                        jsx.jsx("span", { className: "text-muted-foreground block mb-1", children: "Charge Rate (UGX/MT/mo) [Locked]" }),
                        jsx.jsx("input", {
                          type: "number",
                          disabled: true,
                          readOnly: true,
                          className: "w-full rounded border border-border bg-muted px-2.5 py-1.5 font-mono text-xs text-muted-foreground cursor-not-allowed",
                          value: h.charge_rate_ugx_mt_mo,
                        }),
                      ],
                    }),
                    jsx.jsxs("label", {
                      className: "block",
                      children: [
                        jsx.jsx("span", { className: "text-muted-foreground block mb-1", children: "Stock Received (MT)" }),
                        jsx.jsx("input", {
                          type: "number",
                          step: "0.1",
                          className: "w-full rounded border border-border bg-background px-2.5 py-1.5 font-mono text-xs",
                          value: h.stock_received_mt,
                          onChange: (ev) => updateHub(h.id, { stock_received_mt: Math.max(0, Number(ev.target.value) || 0) }),
                        }),
                      ],
                    }),
                    jsx.jsxs("label", {
                      className: "block",
                      children: [
                        jsx.jsx("span", { className: "text-muted-foreground block mb-1", children: "Stock Released (MT)" }),
                        jsx.jsx("input", {
                          type: "number",
                          step: "0.1",
                          className: "w-full rounded border border-border bg-background px-2.5 py-1.5 font-mono text-xs",
                          value: h.stock_released_mt,
                          onChange: (ev) => updateHub(h.id, { stock_released_mt: Math.max(0, Number(ev.target.value) || 0) }),
                        }),
                      ],
                    }),
                  ],
                }),

                jsx.jsxs("div", {
                  className: "grid gap-3 sm:grid-cols-2 text-xs",
                  children: [
                    jsx.jsxs("div", {
                      className: "rounded border border-border/80 bg-secondary/20 p-2.5",
                      children: [
                        jsx.jsx("span", { className: "text-muted-foreground block", children: "Custodian" }),
                        jsx.jsx("span", { className: "font-medium text-foreground", children: h.custodian }),
                      ],
                    }),
                    jsx.jsxs("div", {
                      className: "rounded border border-border/80 bg-secondary/20 p-2.5",
                      children: [
                        jsx.jsx("span", { className: "text-muted-foreground block", children: "Lease & UWRSA Status" }),
                        jsx.jsx("span", { className: "font-medium text-amber-700 dark:text-amber-400", children: h.lease_status }),
                      ],
                    }),
                  ],
                }),

                jsx.jsxs("div", {
                  className: "pt-2 border-t border-border/70 flex items-center justify-between gap-2",
                  children: [
                    jsx.jsx("span", {
                      className: "text-[11px] text-muted-foreground",
                      children: isAdmin ? "Management clearance required to unlock paid billing." : "Paid storage billing locked by management.",
                    }),
                    jsx.jsx(Button, {
                      type: "button",
                      variant: "outline",
                      disabled: true,
                      children: "Enable Paid Billing (LOCKED)",
                    }),
                  ],
                }),
              ],
            },
            h.id
          );
        }),
      }),
    ],
  });
}
