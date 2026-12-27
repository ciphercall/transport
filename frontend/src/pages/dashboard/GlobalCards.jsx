import { useTranslation } from "react-i18next";
import { GRADIENTS, FALLBACK_GRADIENTS } from "@/pages/dashboard/GRADIENTS.jsx";
import { ICONS } from "@/pages/dashboard/ICONS.jsx";

export default function GlobalCards({ cards = [], loading, className }) {
  const { t } = useTranslation();
  const count = cards.length || 8;

  const getGridCols = (n) => {
    if (n === 1) return "grid-cols-1";
    if (n === 2) return "grid-cols-2";
    if (n === 3) return "grid-cols-2 sm:grid-cols-3";
    if (n === 4) return "grid-cols-2 sm:grid-cols-4";
    if (n === 5) return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5";
    if (n === 6) return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6";
    if (n === 7) return "grid-cols-2 sm:grid-cols-4 lg:grid-cols-7";
    if (n === 8) return "grid-cols-2 sm:grid-cols-4 lg:grid-cols-8";
    if (n === 9) return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-9";
    if (n === 10) return "grid-cols-2 sm:grid-cols-5 lg:grid-cols-10";
    if (n === 11) return "grid-cols-2 sm:grid-cols-4 lg:grid-cols-6";
    if (n === 12) return "grid-cols-2 sm:grid-cols-4 lg:grid-cols-6";
    // fallback for large counts
    return "grid-cols-2 sm:grid-cols-4 lg:grid-cols-6";
  };

  const display = cards.length > 0 ? cards : Array(count).fill(null);

  return (
    <div className={`grid gap-2 ${className ? className : getGridCols(count)}`}>
      {display.map((card, i) => {
        const key = card?.key;
        const normalizedLabel = String(card?.label ?? "")
          .replace(/([a-z])([A-Z])/g, "$1 $2")
          .replace(/[_-]/g, " ")
          .trim()
          .toLowerCase();
        // Report APIs may return translated labels without a stable card key.
        // Resolve the known receivable/payable labels back to their semantic
        // translation keys so the label follows the active app language.
        const semanticKey = {
          "মোট প্রাপ্য": "totalReceivable",
          "মোট প্রদেয়": "totalPayable",
          "মোট প্রদেয়": "totalPayable",
          "total receivable": "totalReceivable",
          "total payable": "totalPayable",
          customers: "customers",
          suppliers: "suppliers",
          customer: "customers",
          supplier: "suppliers",
          "customer count": "customers",
          "supplier count": "suppliers",
          "total customers": "customers",
          "total suppliers": "suppliers",
          "গ্রাহক": "customers",
          "সরবরাহকারী": "suppliers",
        }[normalizedLabel];
        const translationKey = {
          grandTotal: "maintenanceCost",
          partCost: "partsCost",
          totalPartsCost: "partsCost",
          maintenance_cost: "maintenanceCost",
          maintenanceCost: "maintenanceCost",
          parts_cost: "partsCost",
          idleVehicle: "idleVehicles",
          totalIdleVehicles: "idleVehicles",
          total_receivable: "totalReceivable",
          total_payable: "totalPayable",
          receivable: "totalReceivable",
          payable: "totalPayable",
          customerCount: "customers",
          supplierCount: "suppliers",
          totalCustomers: "customers",
          totalSuppliers: "suppliers",
        }[key] || semanticKey || {
          "maintenance cost": "maintenanceCost",
          "parts cost": "partsCost",
          "idle vehicles": "idleVehicles",
        }[normalizedLabel] || key;
        const gradient =
          GRADIENTS[key] ?? FALLBACK_GRADIENTS[i % FALLBACK_GRADIENTS.length];
        const icon = ICONS[key] ?? "📦";

        return (
          <div
            key={key ?? i}
            className={`print:border-black print:text-black group relative overflow-hidden rounded-xl p-4 text-white shadow-md transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.02] hover:shadow-xl print:rounded-none print:border print:bg-white print:shadow-none ${gradient}`}
          >
            {/* animated glow */}
            <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
              <div className="absolute -left-10 top-0 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
            </div>

            {/* background icon watermark */}
            <span className="absolute -right-2 -top-1 select-none text-5xl opacity-20 transition-transform duration-500 group-hover:rotate-12 print:hidden">
              {icon}
            </span>

            <p className="print:text-black relative z-10 text-[10px] font-semibold uppercase tracking-widest text-gray-950 dark:text-white/80">
              {loading
                ? "—"
                : t(`maintenanceDashboard.cards.${translationKey}`, {
                  defaultValue: t(`vehicleDashboard.cards.${translationKey}`, {
                    defaultValue: t(`accountDashboard.cards.${translationKey}`, {
                      defaultValue: t(`tripDashboard.cards.${translationKey}`, {
                          defaultValue: card?.label ?? "—",
                        }),
                      }),
                    }),
                  })}
            </p>
            <p className="print:text-black relative z-10 mt-1 text-xl font-bold leading-tight text-gray-950 transition-transform duration-300 group-hover:scale-105 dark:text-white/80">
              {loading
                ? "..."
                : Number(card?.value ?? 0).toLocaleString("en-BD")}
            </p>
          </div>
        );
      })}
    </div>
  );
}
