export const TripSupplierBillPrintCols = [
  { key: "id", label: "ID", default: true },

  { key: "trip.tripTitle", label: "Trip Title", default: true },

  { key: "supplier.tradeName", label: "Supplier Name", default: true },
  { key: "supplier.dealerCode", label: "Dealer Code", default: false },
  { key: "supplier.contactPerson", label: "Contact Person", default: false },
  { key: "supplier.phone", label: "Phone", default: false },

  { key: "accountLedgerName.name", label: "Ledger Name", default: true },

  { key: "date", label: "Date", default: true },
  { key: "voucher_number", label: "Voucher No", default: true },
  { key: "amount", label: "Amount", default: true },
  { key: "note", label: "Note", default: false },

  { key: "cr_by", label: "Created By", default: false },
  { key: "app_by", label: "Approved By", default: false },
  { key: "status", label: "Status", default: true },
  { key: "created_at", label: "Created At", default: false },
];
