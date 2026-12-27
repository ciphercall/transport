const permissions = {
  employee: {
    create: "employee.create",
    read: "employee.read",
    update: "employee.update",
    delete: "employee.delete",
    print: "employee.print",
    approved: "employee.approved",
  },
  user: {
    create: "user.create",
    read: "user.read",
    update: "user.update",
    delete: "user.delete",
    print: "user.print",
    approved: "user.approved",
  },
  dealer: {
    create: "dealer.create",
    read: "dealer.read",
    update: "dealer.update",
    delete: "dealer.delete",
    print: "dealer.print",
    approved: "dealer.approved",
  },
  product: {
    create: "product.create",
    read: "product.read",
    update: "product.update",
    delete: "product.delete",
    print: "product.print",
    approved: "product.approved",
  },
  category: {
    create: "category.create",
    read: "category.read",
    update: "category.update",
    delete: "category.delete",
    print: "category.print",
    approved: "category.approved",
  },
  subCategory: {
    create: "subCategory.create",
    read: "subCategory.read",
    update: "subCategory.update",
    delete: "subCategory.delete",
    print: "subCategory.print",
    approved: "subCategory.approved",
  },
  childCategory: {
    create: "childCategory.create",
    read: "childCategory.read",
    update: "childCategory.update",
    delete: "childCategory.delete",
    print: "childCategory.print",
    approved: "childCategory.approved",
  },
  zone: {
    create: "zone.create",
    read: "zone.read",
    update: "zone.update",
    delete: "zone.delete",
    print: "zone.print",
  },
  quantityType: {
    create: "quantityType.create",
    read: "quantityType.read",
    update: "quantityType.update",
    delete: "quantityType.delete",
  },
  unit: {
    create: "unit.create",
    read: "unit.read",
    update: "unit.update",
    delete: "unit.delete",
    print: "unit.print",
    approved: "unit.approved",
  },
  paymentType: {
    create: "paymentType.create",
    read: "paymentType.read",
    update: "paymentType.update",
    delete: "paymentType.delete",
  },
  bankList: {
    create: "bankList.create",
    read: "bankList.read",
    update: "bankList.update",
    delete: "bankList.delete",
    print: "bankList.print",
    approved: "bankList.approved",
  },
  sms: {
    create: "sms.create",
    read: "sms.read",
    update: "sms.update",
    delete: "sms.delete",
    print: "sms.print",
    approved: "sms.approved",
  },
  company: {
    create: "company.create",
    read: "company.read",
    update: "company.update",
    delete: "company.delete",
    print: "company.print",
    approved: "company.approved",
  },
  sector: {
    create: "sector.create",
    read: "sector.read",
    update: "sector.update",
    delete: "sector.delete",
    print: "sector.print",
    approved: "sector.approved",
  },
  department: {
    create: "department.create",
    read: "department.read",
    update: "department.update",
    delete: "department.delete",
    print: "department.print",
    approved: "department.approved",
  },
  designation: {
    create: "designation.create",
    read: "designation.read",
    update: "designation.update",
    delete: "designation.delete",
    print: "designation.print",
    approved: "designation.approved",
  },
  hrSetting: {
    create: "hrSetting.create",
    read: "hrSetting.read",
    update: "hrSetting.update",
    delete: "hrSetting.delete",
    print: "hrSetting.print",
    approved: "hrSetting.approved",
  },
  roles: {
    create: "roles.create",
    read: "roles.read",
    update: "roles.update",
    delete: "roles.delete",
    print: "roles.print",
    approved: "roles.approved",
  },
  permissions: {
    create: "permissions.create",
    read: "permissions.read",
    update: "permissions.update",
    delete: "permissions.delete",
    print: "permissions.print",
    approved: "permissions.approved",
  },
  userActivity: {
    read: "userActivity.read",
    delete: "userActivity.delete",
    print: "userActivity.print",
  },
  logActivity: {
    read: "logActivity.read",
    delete: "logActivity.delete",
    print: "logActivity.print",
  },
  accClass: {
    create: "accClass.create",
    read: "accClass.read",
  },
  accGroup: {
    create: "accGroup.create",
    read: "accGroup.read",
    update: "accGroup.update",
  },
  accSubGroup: {
    create: "accSubGroup.create",
    read: "accSubGroup.read",
    update: "accSubGroup.update",
  },
  accLedgerName: {
    create: "accLedgerName.create",
    read: "accLedgerName.read",
    update: "accLedgerName.update",
    delete: "accLedgerName.delete",
    print: "accLedgerName.print",
  },
  chartLedger: {
    read: "chartLedger.read",
    print: "chartLedger.print",
  },

  bankLedger: {
    read: "bankLedger.read",
    print: "bankLedger.print",
  },
  btInfo: {
    create: "btInfo.create",
    read: "btInfo.read",
    update: "btInfo.update",
    delete: "btInfo.delete",
    print: "btInfo.print",
    approved: "btInfo.approved",
  },
  jEntry: {
    create: "jEntry.create",
    read: "jEntry.read",
    update: "jEntry.update",
    delete: "jEntry.delete",
    print: "jEntry.print",
    approved: "jEntry.approved",
  },
  prInfo: {
    create: "prInfo.create",
    read: "prInfo.read",
    update: "prInfo.update",
    delete: "prInfo.delete",
    print: "prInfo.print",
    approved: "prInfo.approved",
  },
  ppInfo: {
    create: "ppInfo.create",
    read: "ppInfo.read",
    update: "ppInfo.update",
    delete: "ppInfo.delete",
    print: "ppInfo.print",
    approved: "ppInfo.approved",
  },
  //Feed Sales Permission
  feedTransfer: {
    create: "feedTransfer.create",
    read: "feedTransfer.read",
    update: "feedTransfer.update",
    delete: "feedTransfer.delete",
    print: "feedTransfer.print",
    approved: "feedTransfer.approved",
    posChallan: "feedTransfer.posChallan",
    challan: "feedTransfer.challan",
  },

  feedReceive: {
    create: "feedReceive.create",
    read: "feedReceive.read",
    update: "feedReceive.update",
    delete: "feedReceive.delete",
    print: "feedReceive.print",
    approved: "feedReceive.approved",
  },
  feedStock: {
    read: "feedStock.read",
    print: "feedStock.print",
  },
  feedStockSummery: {
    read: "feedStockSummery.read",
    print: "feedStockSummery.print",
  },
  fpLedger: {
    read: "fpLedger.read",
    print: "fpLedger.print",
  },
  feedStockAdjustment: {
    create: "feedStockAdjustment.create",
    read: "feedStockAdjustment.read",
    update: "feedStockAdjustment.update",
    delete: "feedStockAdjustment.delete",
    print: "feedStockAdjustment.print",
    approved: "feedStockAdjustment.approved",
  },

  feedSalesReturn: {
    create: "feedSalesReturn.create",
    read: "feedSalesReturn.read",
    update: "feedSalesReturn.update",
    delete: "feedSalesReturn.delete",
    print: "feedSalesReturn.print",
    approved: "feedSalesReturn.approved",
  },
  //multi dashboard
  tripDashboard: {
    read: "tripDashboard.read",
  },
  accDashboard: {
    read: "accDashboard.read",
  },
  vehicleDashboard: {
    read: "vehicleDashboard.read",
  },
  maintenanceDashboard: {
    read: "maintenanceDashboard.read",
  },
  gpsDashboard: {
    read: "gpsDashboard.read",
  },
  labInfo: {
    create: "labInfo.create",
    read: "labInfo.read",
    update: "labInfo.update",
    delete: "labInfo.delete",
    print: "labInfo.print",
    approved: "labInfo.approved",
  },
  labDetail: {
    read: "labDetail.read",
    print: "labDetail.print",
    approved: "labDetail.approved",
  },
  labPayment: {
    create: "labPayment.create",
    read: "labPayment.read",
    update: "labPayment.update",
    delete: "labPayment.delete",
    print: "labPayment.print",
    approved: "labPayment.approved",
  },
  //
  invoiceFeed: {
    read: "invoiceFeed.read",
    posInvoiceFeed: "posInvoiceFeed.read",
  },

  challanFeed: {
    read: "challanFeed.read",
    posChallanFeed: "posChallanFeed.read",
  },

  prReport: {
    read: "prReport.read",
    print: "prReport.print",
  },

  empSalesGroup: {
    create: "empSalesGroup.create",
    read: "empSalesGroup.read",
    update: "empSalesGroup.update",
    delete: "empSalesGroup.delete",
    approved: "empSalesGroup.approved",
  },

  // Chicks
  chicksVehicle: {
    create: "chicksVehicle.create",
    read: "chicksVehicle.read",
    update: "chicksVehicle.update",
    delete: "chicksVehicle.delete",
    print: "chicksVehicle.print",
    approved: "chicksVehicle.approved",
  },
  chicksDriver: {
    create: "chicksDriver.create",
    read: "chicksDriver.read",
    update: "chicksDriver.update",
    delete: "chicksDriver.delete",
    print: "chicksDriver.print",
    approved: "chicksDriver.approved",
  },
  chicksRoute: {
    create: "chicksRoute.create",
    read: "chicksRoute.read",
    update: "chicksRoute.update",
    delete: "chicksRoute.delete",
    print: "chicksRoute.print",
  },
  chicksDistribution: {
    create: "chicksDistribution.create",
    read: "chicksDistribution.read",
    update: "chicksDistribution.update",
    delete: "chicksDistribution.delete",
    print: "chicksDistribution.print",
  },

  // Repots
  report: {
    read: "report.read",
  },
  maintenanceReport: {
    read: "maintenanceReport.read",
  },

  // Trips
  tripInformation: {
    read: "tripInformation.read",
    create: "tripInformation.create",
    update: "tripInformation.update",
    delete: "tripInformation.delete",
    print: "tripInformation.print",
    view: "tripInformation.view",
    TPMS: "tripInformation.TPMS", // Trip Primary Model Show
    TVMS: "tripInformation.TVMS", // Trip Vehicle Model Show
    TSMS: "tripInformation.TSMS", // Trip Supplier Model Show
    TCMS: "tripInformation.TCMS", // Trip Customer Model Show
    TES: "tripInformation.TES", // Trip Expense Show
    TVE: "tripInformation.TVE", // Trip Vehicle Edit
    // TSE: "tripInformation.TSE", // Trip Supplier Edit
    TSA: "tripInformation.TSA", // Trip Supplier Add
    // TCE: "tripInformation.TCE", // Trip Customer Edit
    TCA: "tripInformation.TCA", // Trip Customer Add
    TEE: "tripInformation.TEE", // Trip Expense Edit
    TOE: "tripInformation.TOE", // Trip Expense Oil Edit
    status: "tripInformation.status",
  },

  // tripFuelDetails
  tripFuelDetails: {
    read: "tripFuelDetails.read",
    print: "tripFuelDetails.print",
    approved: "tripFuelDetails.approved",
  },

  // Clients
  clients: {
    read: "clients.read",
  },
  clientsInfo: {
    read: "clientsInfo.read",
  },

  // Vehicle
  vehicleInfo: {
    read: "vehicleInfo.read",
    create: "vehicleInfo.create",
    update: "vehicleInfo.update",
    delete: "vehicleInfo.delete",
    print: "vehicleInfo.print",
    status: "vehicleInfo.status",
  },

  // personalItem
  personalItem: {
    read: "personalItem.read",
    create: "personalItem.create",
    update: "personalItem.update",
    delete: "personalItem.delete",
    print: "personalItem.print",
    status: "personalItem.status",
  },

  vehiclesDocuments: {
    read: "vehiclesDocuments.read",
    create: "vehiclesDocuments.create",
    update: "vehiclesDocuments.update",
    delete: "vehiclesDocuments.delete",
    print: "vehiclesDocuments.print",
    status: "vehiclesDocuments.status",
  },

  vehicleProduct: {
    read: "vehiclesDocuments.read",
    create: "vehiclesDocuments.create",
    update: "vehiclesDocuments.update",
    delete: "vehiclesDocuments.delete",
    print: "vehiclesDocuments.print",
    status: "vehiclesDocuments.status",
  },

  itemStock: {
    read: "itemStock.read",
    create: "itemStock.create",
    update: "itemStock.update",
    delete: "itemStock.delete",
    print: "itemStock.print",
    status: "itemStock.status",
  },
  itemMovement: {
    read: "itemMovement.read",
    create: "itemMovement.create",
    update: "itemMovement.update",
    delete: "itemMovement.delete",
    print: "itemMovement.print",
    status: "itemMovement.status",
    sideManu: "itemMovement.sideManu",
  },
  productRequest: {
    read: "productRequest.read",
    create: "productRequest.create",
    update: "productRequest.update",
    delete: "productRequest.delete",
    print: "productRequest.print",
    status: "productRequest.status",
    sideManu: "productRequest.sideManu",
  },
  // maintenance
  maintenance: {
    read: "maintenance.read",
    create: "maintenance.create",
    update: "maintenance.update",
    delete: "maintenance.delete",
    print: "maintenance.print",
    sideManu: "maintenance.sideManu",
    status: "maintenance.status",
    isAuthenticated: "maintenance.isAuthenticated",
  },

  maintenanceRequest: {
    read: "maintenanceRequest.read",
    create: "maintenanceRequest.create",
    update: "maintenanceRequest.update",
    delete: "maintenanceRequest.delete",
    print: "maintenanceRequest.print",
    status: "maintenanceRequest.status",
  },

  workShop: {
    read: "workShop.read",
    create: "workShop.create",
    update: "workShop.update",
    delete: "workShop.delete",
    print: "workShop.print",
    status: "workShop.status",
  },

  issueTypes: {
    read: "issueTypes.read",
    create: "issueTypes.create",
    update: "issueTypes.update",
    delete: "issueTypes.delete",
    print: "issueTypes.print",
    status: "issueTypes.status",
  },

  //settingArea
  settingArea: {
    create: "settingArea.create",
    read: "settingArea.read",
    update: "settingArea.update",
    delete: "settingArea.delete",
    print: "settingArea.print",
    status: "settingArea.status",
  },

  //tripPoint
  tripPoint: {
    create: "tripPoint.create",
    read: "tripPoint.read",
    update: "tripPoint.update",
    delete: "tripPoint.delete",
    print: "tripPoint.print",
    status: "tripPoint.status",
  },

  //tripSupplierBill
  tripSupplierBill: {
    create: "tripSupplierBill.create",
    read: "tripSupplierBill.read",
    update: "tripSupplierBill.update",
    delete: "tripSupplierBill.delete",
    print: "tripSupplierBill.print",
    status: "tripSupplierBill.status",
    multi: "tripSupplierBill.multi",
  },
  //tripCustomerBill
  tripCustomerBill: {
    create: "tripCustomerBill.create",
    read: "tripCustomerBill.read",
    update: "tripCustomerBill.update",
    delete: "tripCustomerBill.delete",
    print: "tripCustomerBill.print",
    status: "tripCustomerBill.status",
    multi: "tripCustomerBill.multi",
  },
  //tripSuspenseIssue
  tripSuspenseIssue: {
    create: "tripSuspenseIssue.create",
    read: "tripSuspenseIssue.read",
    update: "tripSuspenseIssue.update",
    delete: "tripSuspenseIssue.delete",
    print: "tripSuspenseIssue.print",
    status: "tripSuspenseIssue.status",
    multi: "tripSuspenseIssue.multi",
  },
  incomeInfo: {
    create: "incomeInfo.create",
    read: "incomeInfo.read",
    update: "incomeInfo.update",
    delete: "incomeInfo.delete",
    print: "incomeInfo.print",
    status: "incomeInfo.status",
  },
  exSettle: {
    read: "exSettle.read",
    create: "exSettle.create",
    print: "exSettle.print",
    status: "exSettle.status",
    expStatus: "exSettle.expStatus",
    sideManu: "exSettle.sideManu",
  },
  fuel: {
    create: "fuel.create",
    read: "fuel.read",
    update: "fuel.update",
    delete: "fuel.delete",
    print: "fuel.print",
    status: "fuel.status",
    valid: "fuel.valid",
  },
  fuelInfo: {
    create: "fuelInfo.create",
    read: "fuelInfo.read",
    update: "fuelInfo.update",
    delete: "fuelInfo.delete",
    print: "fuelInfo.print",
  },
  kmpl: {
    create: "kmpl.create",
    read: "kmpl.read",
    update: "kmpl.update",
    delete: "kmpl.delete",
    print: "kmpl.print",
    status: "kmpl.status",
  },
  //brand
  brand: {
    create: "brand.create",
    read: "brand.read",
  },

  tripExpense: {
    create: "tripExpense.read",
    read: "tripExpense.print",
    approved: "tripExpense.approved",
  },
};
export default permissions;
