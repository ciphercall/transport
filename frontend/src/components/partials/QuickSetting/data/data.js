// data.js
import tripAdd from "@/assets/images/quickLogo/road-trip.png";
import maintenance from "@/assets/images/quickLogo/optimizing (1).png";
import suspense from "@/assets/images/quickLogo/purchasing.png";
import clintBill from "@/assets/images/quickLogo/cash.png";
import supplierBill from "@/assets/images/quickLogo/ReceivePayment.png";

// color
// bg-gradient-to-r from-orange-400 via-pink-500 to-purple-600
// bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600
// bg-gradient-to-r from-green-400 via-emerald-500 to-teal-600
// bg-gradient-to-r from-sky-400 via-indigo-500 to-violet-600

export const cardData = [
  {
    id: 1,
    title: "Trip Add",
    logo: tripAdd,
    color: "bg-gradient-to-r from-green-400 via-emerald-500 to-teal-600",
    http: "/trip-bookings",
  },
  {
    id: 2,
    title: "Maintenance",
    logo: maintenance,
    color: "bg-gradient-to-r from-orange-400 via-pink-500 to-purple-600",
    http: "/create-maintenance",
  },
  {
    id: 3,
    title: "Supplier bill",
    logo: supplierBill,
    color: "bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600",
    http: "/create-t-supp-b",
  },
  {
    id: 3,
    title: "Clint bill",
    logo: clintBill,
    color: "bg-gradient-to-r from-sky-400 via-indigo-500 to-violet-600",
    http: "/create-t-cus-b",
  },
  {
    id: 4,
    title: "Suspense",
    logo: suspense,
    color: "bg-gradient-to-r from-yellow-400 via-pink-500 to-indigo-600",
    http: "/create-ts-issue",
  },
];
