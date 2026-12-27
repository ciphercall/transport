<?php

use App\Http\Controllers\Api\Integration\ScmTransportMasterSyncController;
use App\Http\Controllers\Api\Report\GpsDashboardReportController;
use Illuminate\Support\Facades\Route;

Route::get('/health', static function () {
    return response()->json(['ok' => true]);
});
use App\Http\Controllers\UserEmployeeSyncController;
use App\Http\Controllers\SalesEmployeeFlatController;



use App\Http\Controllers\Api\{
    AccountClassController,
    AccountDashboardController,
    AccountGroupController,
    AccountLedgerNameController,
    AccountSubGroupController,
    AllViewController,
    BankListController,
    CategoryController,
    ChildCategoryController,
    CompanyController,
    DepartmentController,
    DesignationController,
    LocationController,
    RegisterController,
    SectorController,
    UserController,
    UserActivityController,
    LogActivityController,
    QuantityTypeController,
    DealerController,
    PaymentTypeController,
    ProductController,
    SalesHasPaymentsController,
    SubCategoryController,
    UnitController,
    ZoneController,
    AuditLogController,
    BankLedgerController,
    BankTransferInfoController,
    CompanyLedgerController,
    NotificationController,
    LedgerController,
    InventoryController,
    ProductTypeController,
    // Added new controllers
    JournalEntryController,
    LedgerReportController,
    PaymentReceiveInfoController,
    SendSmsController,
    JournalEntry\DebitVoucherController,
    PaymentPayableController,
    DealerViewController,
    EmpManageGroupController,
    EmpSalesGroupController,
    SmsController,
    PaymentReceiveReportController
};
use App\Http\Controllers\Api\Chicks\DeliveryController;
use App\Http\Controllers\Api\Chicks\DriverController;
use App\Http\Controllers\Api\Chicks\RouteController;
use App\Http\Controllers\Api\Chicks\VehicleController;
use App\Http\Controllers\Api\Feed\FeedProductionLedgerController;
use App\Http\Controllers\Api\Feed\FeedReceiveController;
use App\Http\Controllers\Api\Feed\FeedSalesReturnController;
use App\Http\Controllers\Api\Feed\FeedStockAdjustmentController;
use App\Http\Controllers\Api\Feed\FeedStockController;
use App\Http\Controllers\Api\Feed\FeedTransferController;
use App\Http\Controllers\Api\Feed\LabourInfoController;
use App\Http\Controllers\Api\Feed\LabourDetailController;
use App\Http\Controllers\Api\Feed\LabourPaymentController;
use App\Http\Controllers\Api\Feed\FeedReportController;
use App\Http\Controllers\Api\Integration\ScmVehicleController;
use App\Http\Controllers\Api\Integration\TransportIntegrationController;
use App\Http\Controllers\Api\Integration\TripAppController;
use App\Http\Controllers\Api\Report\AccountsDashboardReportController;
use App\Http\Controllers\Api\Report\MaintenanceCostWiseReportController;
use App\Http\Controllers\Api\Report\MaintenanceDashboardReportController;
use App\Http\Controllers\Api\Report\MaintenanceGeneralReportController;
use App\Http\Controllers\Api\Report\MaintenanceVehicleWiseReportController;
use App\Http\Controllers\Api\Report\TransportDashboardReportController;
use App\Http\Controllers\Api\Report\TripCustomerBillWiseReportController;
use App\Http\Controllers\Api\Report\TripDriverBillReportController;
use App\Http\Controllers\Api\Report\TripExpenseBillWiseReportController;
use App\Http\Controllers\Api\Report\TripFuelBillWiseReportController;
use App\Http\Controllers\Api\Report\TripOutsideFuelExpenseReportController;
use App\Http\Controllers\Api\Report\TripSupplierBillWiseReportController;
use App\Http\Controllers\Api\Report\TripVehicleWiseReportController;
use App\Http\Controllers\Api\Report\VehicleDashboardReportController;
use App\Http\Controllers\Api\Transport\BrandController;
use App\Http\Controllers\Api\Transport\FuelController;
use App\Http\Controllers\Api\Transport\TTripController;
use App\Http\Controllers\Api\Transport\TVehicleController;
use App\Http\Controllers\Api\Transport\TVehicleDocumentController;
use App\Http\Controllers\Api\Transport\SettingAreaController;
use App\Http\Controllers\Api\Transport\TTripPointController;
use App\Http\Controllers\Api\Transport\TripSupplierBillController;
use App\Http\Controllers\Api\Transport\TripCustomerBillController;
use App\Http\Controllers\Api\Transport\TripSuspenseIssueController;
use App\Http\Controllers\Api\Transport\TripExpenseController;
use App\Http\Controllers\Api\Transport\TripSuspenseSettlementController;
use App\Http\Controllers\Api\Transport\TripIncomeController;
use App\Http\Controllers\Api\Transport\TWorkshopController;
use App\Http\Controllers\Api\Transport\TVehicleMaintenanceRequestController;
use App\Http\Controllers\Api\Transport\TVehicleMaintenanceJobController;
use App\Http\Controllers\Api\Transport\InventorySerialController;
use App\Http\Controllers\Api\Transport\FuelIssueController;
use App\Http\Controllers\Api\Transport\FuelIssueReportController;
use App\Http\Controllers\Api\Transport\IssueTypeController;
use App\Http\Controllers\Api\Transport\SectorWiseClosingStockController;
use App\Http\Controllers\Api\Transport\TStoreRequestController;
use App\Http\Controllers\Api\Transport\TVehicleCategoryController;
use App\Http\Controllers\Api\Transport\TVehicleFuelBalanceController;
use App\Http\Controllers\Api\Transport\TVehicleItemMovementController;
use App\Http\Controllers\Api\Transport\TVehicleItemStockController;
use App\Http\Controllers\Api\Transport\TVehicleKmplController;
use App\Http\Controllers\Api\Transport\TVehicleTypeController;
use App\Services\SalesEmployeeSyncService;
use Illuminate\Http\Request;
/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::get('/get-vehicle-active-list', [ScmVehicleController::class, 'getActiveVehicleRaw'])->name('getActiveVehicleRaw');
Route::get('/get-vehicle-m-history/{vehicleId}', [ScmVehicleController::class, 'getVehicleLastFiveMaintenanceData'])->name('getVehicleLastFiveMaintenanceData');
Route::get('/get-employee-list', [ScmVehicleController::class, 'getEmployeeList'])->name('getEmployeeList');
Route::get('/get-driver-list', [ScmVehicleController::class, 'getDriverList'])->name('getDriverList');
Route::get('/get-issue-type-list', [ScmVehicleController::class, 'getIssueTypeList'])->name('getIssueTypeList');
Route::get('/get-trips-list', [TripAppController::class, 'getAppTripList']);
//transport to scm
Route::post('integration/transport/fuel-issue', [TransportIntegrationController::class, 'storeFuelIssue']);


Route::group(['prefix' => 'v2'], function () {
    Route::post('register', [UserController::class, 'storeAdminUser']);
    Route::post('/a/login', [RegisterController::class, 'login']);
    Route::get('/send-sms', [SendSmsController::class, 'sendSmsNotification']);
    Route::get('/check-sms-balance', [SendSmsController::class, 'checkBalance']);
});

Route::group(['prefix' => 'v2', 'middleware' => 'jwt.verify'], function () {

    require __DIR__.'/pcns.php';

    // Finder credentials stay in Laravel; all GPS requests require the existing JWT login.
    Route::prefix('finder')->controller(\App\Http\Controllers\Api\FinderController::class)->group(function () {
        Route::get('vehicles', 'vehicles');
        Route::post('vehicles/location', 'locations');
        Route::post('vehicles/data', 'history');
    });

    /*
    |--------------------------------------------------------------------------
    | SCM → Transport Master Data Integration
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/integrations/scm/transport-master/preview',
        [ScmTransportMasterSyncController::class, 'preview']
    );

    Route::post(
        '/integrations/scm/transport-master/sync',
        [ScmTransportMasterSyncController::class, 'sync']
    );

    //sms
    Route::post('/sms/send', [SmsController::class, 'sendToClient']);
    Route::apiResource('sms', SmsController::class);


    Route::get('/sync-sales-employees', function (SalesEmployeeSyncService $syncService) {
        $result = $syncService->sync();

        return response()->json([
            'success' => $result['status'],
            'new_records_added' => $result['new'],
            'message' => $result['status']
                ? "{$result['new']}টি নতুন রেকর্ড সংযুক্ত হয়েছে।"
                : "ডেটা সিঙ্ক ব্যর্থ হয়েছে।"
        ]);
    });

    Route::get('/sales-employees-flat', [SalesEmployeeFlatController::class, 'index']);
    Route::post('/sales-employees-flat', [SalesEmployeeFlatController::class, 'store']);
    Route::get('/sales-employees-flat-without-transport', [SalesEmployeeFlatController::class, 'withoutProductionFarm']);
    Route::get('/accounts/sync-driver-helper-ledgers', [SalesEmployeeFlatController::class, 'syncDriverHelperLedgers']);

    // Location Management
    Route::get('get-countries', [LocationController::class, 'getAllCountries'])->name('get-countries');
    Route::get('get-divisions', [LocationController::class, 'getAllDivisions'])->name('get-divisions');
    Route::get('get-only-divisions', [LocationController::class, 'getOnlyDivisions'])->name('get-only-divisions');
    Route::get('get-districts', [LocationController::class, 'getDistricts'])->name('getDistrict');
    Route::get('get-districts/{division_id}', [LocationController::class, 'getAllDistricts'])->name('get-districts');
    Route::get('get-upazilas/{district_id}', [LocationController::class, 'getAllUpazilas'])->name('get-upazilas');
    Route::get('get-upazilas', [LocationController::class, 'getUpazilas'])->name('getUpazila');

    // User Management
    Route::get('get/data', [RegisterController::class, 'data']);
    Route::get('logout', [RegisterController::class, 'logout']);
    Route::get('/user/list', [UserController::class, 'allUser']);
    Route::get('/get-my-info', [UserController::class, 'getSelf']);
    Route::get('/user-single/{id}', [UserController::class, 'getAdminUser']);
    Route::post('/user/store', [UserController::class, 'storeAdminUser']);
    Route::get('/get-my-information/{userId}', [UserController::class, 'getAdminUser']);
    Route::put('/user/update/{userId}', [UserController::class, 'updateAdminUser']);
    Route::delete('/user/delete/{userId}', [UserController::class, 'deleteUser']);
    Route::post('/users/status/update/{id}', [UserController::class, 'statusUpdate'])->name('Status-update');
    Route::get('/user/listByValue', [UserController::class, 'userFilter']);

    // Admin Roles and Permissions
    Route::get('/get_roles', [\App\Http\Controllers\Api\RoleController::class, 'index']);
    Route::post('/add/role', [\App\Http\Controllers\Api\RoleController::class, 'storeRole']);
    Route::get('/single_role/{id}', [\App\Http\Controllers\Api\RoleController::class, 'search_by_role']);
    Route::post('/update_role/{id}', [\App\Http\Controllers\Api\RoleController::class, 'update_role_By_RoleId']);
    Route::delete('/delete_role/{id}', [\App\Http\Controllers\Api\RoleController::class, 'delete_role_By_RoleId']);
    Route::get('/get_permissions', [\App\Http\Controllers\Api\RoleController::class, 'permission']);
    Route::post('/store/permission', [\App\Http\Controllers\Api\RoleController::class, 'store']);
    Route::post('/update_permission/{id}', [\App\Http\Controllers\Api\RoleController::class, 'updatePermission']);
    Route::delete('/delete_permission/{id}', [\App\Http\Controllers\Api\RoleController::class, 'deletePermission']);
    Route::get('/role/permission/list', [\App\Http\Controllers\Api\RoleController::class, 'getRolePermission']);
    Route::post('/role/permission/store', [\App\Http\Controllers\Api\RoleController::class, 'storeRolePermission']);
    Route::post('/role/permission/update', [\App\Http\Controllers\Api\RoleController::class, 'updateRolePermission']);
    Route::get('/getPermissionByRole', [\App\Http\Controllers\Api\RoleController::class, 'getPermissionByRole']);

    // Sector, Department, Designation Management
    Route::apiResource('sectors', SectorController::class);
    Route::get('/getsectorlisturl', [SectorController::class, 'getSectorList'])->name('getSectorList');
    Route::get('/getSectorFilterList', [SectorController::class, 'getSectorFilterList'])->name('getSectorFilterList');
    Route::get('/get-sales-point', [SectorController::class, 'getSalesPointList'])->name('getSalesPointList');
    Route::get('/get-farm-list', [SectorController::class, 'getFarmList'])->name('getFarmList');
    Route::get('/get-sales-point-filter', [SectorController::class, 'getSalesPointFilterList'])->name('getSalesPointFilterList');
    Route::get('/get-farm-filter', [SectorController::class, 'getFarmFilterList'])->name('getFarmFilterList');
    Route::get('/get-sec-type-filter', [SectorController::class, 'getSectorTypeFilterList'])->name('getSectorTypeFilterList');

    Route::apiResource('departments', DepartmentController::class);
    Route::apiResource('designations', DesignationController::class);

    // Company Management
    Route::apiResource('companies', CompanyController::class); // Manage companies
    Route::get('/get-com-list', [CompanyController::class, 'getComList'])->name('getComList');

    // BankList, PaymentType Management
    Route::apiResource('bank-lists', BankListController::class);
    Route::get('/get-bank-list', [BankListController::class, 'getBankList'])->name('getBankList');
    Route::get('/bankListForAccounts', [AccountLedgerNameController::class, 'getBankDropdown']);
    Route::get('/dealerListForAccounts', [AccountLedgerNameController::class, 'getDealerDropdown']);
    Route::get('/get-all-expense-names', [AccountLedgerNameController::class, 'getAllExpenseNames']);
    Route::get('/get-all-income-names', [AccountLedgerNameController::class, 'getAllIncomeNames']);

    Route::apiResource('p-types', PaymentTypeController::class);


    // Zone Management
    Route::apiResource('zones', ZoneController::class);
    // Product Type Management
    Route::apiResource('product-types', ProductTypeController::class); // Manage product types
    // Product Management
    //auto productId create
    Route::get('/products/latest-id', [ProductController::class, 'getLatestProductId']);
    Route::get('products/by-child/{childCategoryId}', [ProductController::class, 'getByChildCategory']);


    Route::apiResource('products', ProductController::class); // Manage products
    Route::get('/get-pro-list', [ProductController::class, 'getProList'])->name('getProList');
    Route::get('/get-cate-pro-list', [ProductController::class, 'getProCateList'])->name('getProCateList');
    Route::get('products/child-category/{id}', [ProductController::class, 'getProductsByChildCategory']);
    Route::get('pro/c-category/{id}', [ProductController::class, 'getProductStockByFilters']);
    Route::get('/getChildCateProList', [ProductController::class, 'getChildCateProductApproveList'])->name('getChildCateProductApproveList');
    Route::get('/getSubCateProList', [ProductController::class, 'getSubCateProductApproveList'])->name('getSubCateProductApproveList');
    Route::get('/getSubCateProListUpdateM', [ProductController::class, 'getSubCateProductApproveListUpdateM'])->name('getSubCateProductApproveListUpdateM');
    Route::get('/get-product-wise-child-category-approve-list', [ProductController::class, 'getProductWiseChildCategoryApproveList']);
    Route::get('/approved-fuel-products', [ProductController::class, 'getApprovedFuelProducts'])->name('getApprovedFuelProducts');
    Route::get('/fuel-products', [ProductController::class, 'getFuelProducts'])->name('getFuelProducts');


    Route::get('/getItemSubCateProList', [ProductController::class, 'getVehicleSubCateProductApproveList'])->name('getVehicleSubCateProductApproveList');

    //feed
    Route::get('pro/fc-category/{id}', [ProductController::class, 'getFeedProductStockByFilters']);
    Route::get('pro/f-cate-category/{id}', [ProductController::class, 'getFeedCateProductStockByFilters']);
    Route::get('feed-products/child-category/{id}', [ProductController::class, 'getFeedProductsByChildCategory']);
    Route::get('feed-products/category/{id}', [ProductController::class, 'getFeedProductsByCategory']);
    Route::get('/approved-feed-products', [ProductController::class, 'getApprovedFeedProducts']);
    Route::get('/approved-chicks-products', [ProductController::class, 'getApproveChicksProducts']);
    Route::get('/all-chicks-products', [ProductController::class, 'getProductsWithCategory']);


    // Category Management
    Route::apiResource('categories', CategoryController::class); // Manage categories
    Route::get('/get-cate-list', [CategoryController::class, 'getCateList'])->name('getCateList');

    // SubCategory Management
    Route::apiResource('sub-categories', SubCategoryController::class); // Manage subcategories
    Route::get('/get-sub-active-list', [SubCategoryController::class, 'getSubActiveList'])->name('getSubActiveList');
    Route::get('/get-veh-sub-active-list', [SubCategoryController::class, 'getVehicleSubActiveList'])->name('getVehicleSubActiveList');

    // ChildCategory Management
    Route::apiResource('child-categories', ChildCategoryController::class); // Manage child categories
    Route::get('/get-child-cate-list', [ChildCategoryController::class, 'getChildCateList'])->name('getChildCateList');
    Route::get('/get-child-active-list', [ChildCategoryController::class, 'getChildActiveList'])->name('getChildActiveList');
    Route::get('/get-feed-child-cate-list', [ChildCategoryController::class, 'getFeedChildCateList'])->name('getFeedChildCateList');
    Route::get('/get-chicks-child-cate-list', [ChildCategoryController::class, 'getChicksChildCateList'])->name('getChicksChildCateList');
    Route::get('/get-transport-child-cate-list', [ChildCategoryController::class, 'getTransportChildCateList'])->name('getTransportChildCateList');

    // Unit, QuantityType Management
    Route::apiResource('units', UnitController::class); // Manage production units
    Route::apiResource('q-types', QuantityTypeController::class);
    // Sales Endpoint Management

    // Inventory Management
    Route::apiResource('inventories', InventoryController::class); // Manage inventories
    Route::get('/inventories/current-stock', [InventoryController::class, 'getCurrentStock'])->name('getCurrentStock');
    Route::get('/inventories/category-wise-stock', [InventoryController::class, 'getCategoryWiseStock'])->name('getCategoryWiseStock');
    Route::get('/inventories/{unit_id}/track-supply', [InventoryController::class, 'trackSupplyByUnit'])->name('trackSupplyByUnit');



    // Ledger and Journal Management
    Route::apiResource('ledgers', LedgerController::class); // Manage ledgers
    Route::get('/ledgers/journal', [LedgerController::class, 'getJournal'])->name('getJournal');
    Route::get('/ledgers/unit-journal/{unit_id}', [LedgerController::class, 'getUnitJournal'])->name('getUnitJournal');
    Route::get('/ledgers/transport-journal/{transport_id}', [LedgerController::class, 'getTransportJournal'])->name('getTransportJournal');

    // Audit Logs
    Route::apiResource('audit-logs', AuditLogController::class); // View audit logs
    Route::get('/audit-logs/{model_type}/{model_id}', [AuditLogController::class, 'getAuditLogsByModel'])->name('getAuditLogsByModel');

    // Notifications
    Route::apiResource('notifications', NotificationController::class); // Manage notifications
    Route::put('/notifications/{id}/mark-as-read', [NotificationController::class, 'markAsRead'])->name('markNotificationAsRead');
    Route::get('/notifications/unread', [NotificationController::class, 'getUnreadNotifications'])->name('getUnreadNotifications');

    // Status Updates for Different Modules
    Route::post('/sec/status/update/{id}', [SectorController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/dep/status/update/{id}', [DepartmentController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/com/status/update/{id}', [CompanyController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/deg/status/update/{id}', [DesignationController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/del/status/update/{id}', [DealerController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/pro/status/update/{id}', [ProductController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/cat/status/update/{id}', [CategoryController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/sub/status/update/{id}', [SubCategoryController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/chi/status/update/{id}', [ChildCategoryController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/uni/status/update/{id}', [UnitController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/bnk/status/update/{id}', [BankListController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/bti/status/update/{id}', [BankTransferInfoController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/esg/status/update/{id}', [EmpSalesGroupController::class, 'statusUpdate'])->name('Status-update');

    // UserActivity & LogActivity
    Route::get('/get/list', [UserActivityController::class, 'index'])->name('get_list');
    Route::get('/get/useracti_list', [UserActivityController::class, 'useracti_list'])->name('useracti_list');
    Route::get('/export/useractivity/csv', [UserActivityController::class, 'exportExcel']);
    Route::delete('/delete/user/list', [UserActivityController::class, 'destroy'])->name('delete_activity_list');
    Route::get('/get/log/list', [LogActivityController::class, 'index'])->name('get-list');
    Route::delete('/delete/log/list', [LogActivityController::class, 'destroy'])->name('delete_list');


    // CompanyLedger Management
    Route::apiResource('com-ledgers', CompanyLedgerController::class);

    // PaymentReceiveInfo Management
    Route::apiResource('pr-infos', PaymentReceiveInfoController::class);
    Route::get('/auto-gen-next-vou-no', [PaymentReceiveInfoController::class, 'autoGenerateNextVouNo']);
    Route::post('/update-payment-receive-status/{id}', [PaymentReceiveInfoController::class, 'updateStatus']);
    Route::post('/multiStatus', [PaymentReceiveInfoController::class, 'updateMultiStatus']);

    // BankLedger, BankTransferInfo Management
    Route::apiResource('bank-ledgers', BankLedgerController::class);
    Route::apiResource('bt-infos', BankTransferInfoController::class);
    Route::get('/auto-gen-next-btr-id', [BankTransferInfoController::class, 'autoGenerateNextBtrId']);

    // Account Class, Group, SubGroup, ledgerName Management
    Route::apiResource('acc-class', AccountClassController::class);
    Route::apiResource('acc-group', AccountGroupController::class);
    Route::get('/groups-subgroups', [AccountClassController::class, 'getGroupsAndSubGroupsBy']);
    Route::post('/get-auto-code', [AccountLedgerNameController::class, 'getAutoCode']);

    Route::apiResource('acc-sub-group', AccountSubGroupController::class);
    Route::apiResource('acc-ledger-name', AccountLedgerNameController::class);
    Route::get('/ledger-names/d', [AccountLedgerNameController::class, 'getDLedgerNames']);
    Route::get('/ledger-names/fd', [AccountLedgerNameController::class, 'getFeedDLedgerNames']);
    Route::get('/ledger-names/ed', [AccountLedgerNameController::class, 'getEggDLedgerNames']);
    Route::get('/ledger-names/cd', [AccountLedgerNameController::class, 'getChicksDLedgerNames']);
    Route::get('/ledger-names/cs', [AccountLedgerNameController::class, 'getCsDLedgerNames']);
    Route::get('/ledger-names/sp', [AccountLedgerNameController::class, 'getSpDLedgerNames']);

    // Dealer Management
    Route::apiResource('dealers', DealerController::class);
    Route::get('/get-deal-list', [DealerController::class, 'getDealList'])->name('getDealList');
    Route::post('/dealersstore', [DealerController::class, 'store']);
    Route::get('/get-service-deal-list', [DealerController::class, 'getServiceDealList'])->name('getServiceDealList');
    Route::get('/get-st-deal-list', [DealerController::class, 'getSupplierTransporterDealList'])->name('getSupplierTransporterDealList');
    Route::get('/get-cp-deal-list', [DealerController::class, 'getCustomerPartnerDealList'])->name('getCustomerPartnerDealList');

    // cash clear
    Route::get('clear', [UserController::class, 'clear']);

    //sales revenue heads company wise
    Route::post('/get-sales-revenue-heads', [AccountLedgerNameController::class, 'getSalesRevenueHeads']);

    //Dealer CurrentBalance
    Route::get('/get-dealer-current-balance/{id}', [DealerController::class, 'getDealerBalance']);
    Route::get('/get-dealer-fc-current-balance/{id}', [DealerController::class, 'getDealerFeedChicksBalance']);
    Route::post('/company-wise-dealer-ledger-report/{id}', [LedgerReportController::class, 'companyWiseDealerLedgerReport']);
    Route::post('/dealer-ledger-report/{id}', [LedgerReportController::class, 'dealerLedgerReport']);
    Route::post('/bank-ledger-report/{id}', [LedgerReportController::class, 'bankLedgerReport']);
    Route::post('/dealer-closing-balance-report', [LedgerReportController::class, 'getDealerClosingBalanceReport']);
    //
    Route::post('/chart-of-head-ledger-report/{id}', [LedgerReportController::class, 'chartOfHeadLedgerReport']);

    // DealerGroup wise Egg,Feed,Chicks ClosingBalance
    Route::get('/getFeedDealerClosingBalance', [LedgerReportController::class, 'getFeedDealerClosingBalanceReport']);
    Route::get('/getEggDealerClosingBalance', [LedgerReportController::class, 'getEggDealerClosingBalanceReport']);
    Route::get('/getChicksDealerClosingBalance', [LedgerReportController::class, 'getChicksDealerClosingBalanceReport']);

    Route::get('/getSpDealerClosingBalance', [LedgerReportController::class, 'getSpDealerClosingBalanceReport']);
    Route::get('/getCsDealerClosingBalance', [LedgerReportController::class, 'getCsDealerClosingBalanceReport']);

    //Payment Receive Info Update
    Route::post('/payment-receive-info-update/{id}', [PaymentReceiveInfoController::class, 'update']);

    //Journal Entry Debit Voucher
    Route::prefix('journal')->group(function () {
        Route::get('/debit-vouchers', [DebitVoucherController::class, 'index']);
        Route::get('/debit-vouchers/{id}', [DebitVoucherController::class, 'show']);
        Route::post('/debit-vouchers/store', [DebitVoucherController::class, 'store']);
        Route::post('/debit-vouchers/{id}/update', [DebitVoucherController::class, 'update']);
        Route::delete('/debit-vouchers/{id}', [DebitVoucherController::class, 'destroy']);
        Route::post('/debit-vouchers/{id}/status', [DebitVoucherController::class, 'updateStatus']);
    });


    //Payment Payable Info Update
    Route::apiResource('pp-infos', PaymentPayableController::class);
    Route::post('/pp-infos/{id}/update', [PaymentPayableController::class, 'update']);
    Route::post('/pp-infos/{id}/update-status', [PaymentPayableController::class, 'updateStatus']);
    Route::delete('/pp-infos/{id}/delete', [PaymentPayableController::class, 'delete']);
    Route::get('/auto-gen-pay-vou-no', [PaymentPayableController::class, 'autoGeneratePayVouNo']);

    // JournalEntry Management
    Route::apiResource('journal-entries', JournalEntryController::class);

    Route::post('/journal-entries/{id}/update', [JournalEntryController::class, 'update']);

    Route::post('/journal-entries/update-status', [JournalEntryController::class, 'updateStatus']);
    Route::get('/auto-gen-jre-vou-no', [JournalEntryController::class, 'autoGenerateJournalVouNo']);

    //  Feed Stock Management
    Route::apiResource('feed-stocks', FeedStockController::class);
    Route::apiResource('deliveries', DeliveryController::class);
    Route::get('/get-feedStock', [FeedStockController::class, 'getFeedStock']);
    Route::get('/get-production-FeedStock', [FeedStockController::class, 'getFeedProductStocksByChildCategory']);

    // SectorWiseClosingStock Management
    Route::get('sector-wise-closing-stocks', [SectorWiseClosingStockController::class, 'index']);
    Route::post('sector-wise-closing-stocks/sync', [SectorWiseClosingStockController::class, 'sync']);

    // Feed StockAdjustment Management
    Route::apiResource('feed-adjustments', FeedStockAdjustmentController::class);
    Route::prefix('feed-adjustments')->group(function () {
        Route::get('/', [FeedStockAdjustmentController::class, 'index']);
        Route::get('/details/{id}', [FeedStockAdjustmentController::class, 'getFeedAdjustmentDetails']);
        Route::post('/', [FeedStockAdjustmentController::class, 'store']);
        Route::get('/{adjId}', [FeedStockAdjustmentController::class, 'show']);
        Route::post('/{adjId}', [FeedStockAdjustmentController::class, 'update']);
        Route::post('/{id}/status', [FeedStockAdjustmentController::class, 'updateStatus']);
        Route::delete('/{id}', [FeedStockAdjustmentController::class, 'destroy']);
    });

    // Feed Production Ledger Management
    Route::apiResource('fp-ledgers', FeedProductionLedgerController::class);
    Route::post('/fpl/status/update/{id}', [FeedProductionLedgerController::class, 'statusUpdate'])->name('Status-update');

    // Feed Transfer Management
    Route::apiResource('feed-transfers', FeedTransferController::class);
    Route::prefix('feed-transfers')->group(function () {
        Route::get('/', [FeedTransferController::class, 'index']);
        Route::post('/', [FeedTransferController::class, 'store']);
        Route::get('/{id}', [FeedTransferController::class, 'show']);
        Route::post('/{id}', [FeedTransferController::class, 'update']);
        Route::post('/{id}/status', [FeedTransferController::class, 'updateStatus']);
        Route::post('/{id}/decline', [FeedTransferController::class, 'declineFeedTransfer']);
    });
    Route::get('/get-feed-tr-list', [FeedTransferController::class, 'getTransferList'])->name('getFeedTransferList');
    Route::get('/get-feed-tr-sec-list', [FeedTransferController::class, 'getFeedTransferSecList'])->name('getTransferSecList');
    Route::get('/old-trans-data', [FeedTransferController::class, 'getOldTransferData']);
    //approved oldTransferId marked
    Route::get('/transport-receives/approved-old-transfer-ids', [FeedReceiveController::class, 'approvedOldTransferIds']);

    // Feed Receive Management
    Route::apiResource('feed-receives', FeedReceiveController::class);
    Route::get('/get-next-batch/{productId}', [FeedReceiveController::class, 'getNextBatchNo']);
    Route::get('/next-sn-start', [FeedReceiveController::class, 'nextSnStart']); //auto sn create
    Route::prefix('feed-receives')->group(function () {
        Route::get('/', [FeedReceiveController::class, 'index']);
        Route::post('/', [FeedReceiveController::class, 'store']);
        Route::get('/{id}', [FeedReceiveController::class, 'show']);
        Route::post('/{id}', [FeedReceiveController::class, 'update']);
        Route::post('/{id}/status', [FeedReceiveController::class, 'updateStatus']);
        Route::delete('/{id}', [FeedReceiveController::class, 'destroy']);
    });

    //feed report
    Route::get('/feed-report/all-dealers-target-vs-achievement', [FeedReportController::class, 'allDealersTargetVsAchievement']);
    Route::get('/feed-report/dealer-target-vs-achievement', [FeedReportController::class, 'dealerTargetVsAchievement']);
    Route::get('feed-report/return-qty', [FeedReportController::class, 'allDealersReturnQty']);

    // Labour info
    Route::apiResource('lab-infos', LabourInfoController::class);
    Route::post('/lbi/status/update/{id}', [LabourInfoController::class, 'statusUpdate'])->name('Status-update');
    Route::get('/get-lab-info-list', [LabourInfoController::class, 'getLabInfoList'])->name('getLabInfoList');

    // Labour details
    Route::apiResource('lab-details', LabourDetailController::class);
    Route::post('/lbd/status/update/{id}', [LabourDetailController::class, 'statusUpdate'])->name('Status-update');

    // Labour payment
    Route::apiResource('lab-payments', LabourPaymentController::class);
    Route::post('/lbp/status/update/{id}', [LabourPaymentController::class, 'statusUpdate'])->name('Status-update');
    Route::post('/labour-payment-generate', [LabourPaymentController::class, 'generatePayment'])->name('generatePayment');

    //paymentReciveReport
    Route::get('payment-receive-reports', [PaymentReceiveReportController::class, 'index']);
    Route::get('/filtered-bank-summary', [PaymentReceiveReportController::class, 'getFilteredCollectionSummary']);
    Route::get('/company-bank-summary', [PaymentReceiveReportController::class, 'getCompanyWiseBankSummary']);
    Route::get('/get-egg-bank-total', [PaymentReceiveReportController::class, 'getEggBankTotal']);
    Route::get('/get-feed-bank-total', [PaymentReceiveReportController::class, 'getFeedBankTotal']);

    //

    Route::get('/feed-return-report', [FeedReportController::class, 'getFeedReturnReport']);
    Route::get('/feed-return-sum', [FeedReportController::class, 'getFeedReturnSum']);
    Route::get('/egg-return-report', [FeedReportController::class, 'getEggReturnReport']);
    Route::get('/egg-return-sum', [FeedReportController::class, 'getEggReturnSum']);

    //
    Route::apiResource('emp-sales-group', EmpSalesGroupController::class);
    Route::apiResource('emp-manage-group', EmpManageGroupController::class);

    // Vehicle,Driver,Route,Delivery
    Route::apiResource('vehicles', VehicleController::class);
    Route::post('/veh/status/update/{id}', [VehicleController::class, 'statusUpdate'])->name('Status-update');
    Route::apiResource('drivers', DriverController::class);
    Route::post('/dri/status/update/{id}', [DriverController::class, 'statusUpdate'])->name('Status-update');
    Route::apiResource('routes', RouteController::class);
    Route::post('/rut/status/update/{id}', [RouteController::class, 'statusUpdate'])->name('Status-update');
    Route::get('/get-rut-active-list', [RouteController::class, 'getRouteActiveList'])->name('getRouteActiveList');
    Route::get('/deliveries/by-sale/{saleId}', [DeliveryController::class, 'getDeliveries']);
    Route::post('/update-delivery-info-bulk', [DeliveryController::class, 'updateDeliveryInfoBulk']);
    Route::post('/c-deliveries/multi-status', [DeliveryController::class, 'multiStatusUpdate']);

    Route::post('/dlv/status/update/{id}', [DeliveryController::class, 'statusUpdate'])->name('Status-update');
    Route::get('/get-deliveries', [DeliveryController::class, 'getFilteredDeliveries']);
    Route::get('/get-routesale', [DeliveryController::class, 'routesaleQty']);
    //   Route::put('/update-single-or-multi', [DeliveryController::class, 'updateSingleOrMultiDelivery']);
    Route::match(['post', 'put'], '/update-single-or-multi', [DeliveryController::class, 'updateSingleOrMultiDelivery'])
        ->name('deliveries.split-merge');

    //---------------------------------------------------Transport--------------------------------------------------//
    // T Vehicle
    Route::get('t-vehicles/active-raw', [TVehicleController::class, 'activeVehicleRaw']);
    Route::apiResource('t-vehicles', TVehicleController::class);
    Route::post('/tv/status/{id}', [TVehicleController::class, 'statusUpdate'])->name('Status-update');
    Route::apiResource('t-documents', controller: TVehicleDocumentController::class);
    Route::post('/tvd/status/update/{id}', [TVehicleDocumentController::class, 'statusUpdate'])->name('Status-update');
    //

    Route::get('trips/raw-list', [TTripController::class, 'rawTrips']);
    Route::get('trip-fuel-details-only', [TTripController::class, 'tripFuelDetailsOnly']);

    Route::apiResource('t-trips', TTripController::class);
    //single add+update customer bill
    Route::post('t-trips/{trip}/customer-bills/add', [TTripController::class, 'addCustomerBills']);

    //delete trip_id wise
    Route::post('/customer-bills/delete-by-trip-customer', [TTripController::class, 'deleteCustomerBillsByTripCustomer']);

    Route::post('t-trips/{trip}/customer-bills/update', [TTripController::class, 'updateCustomerBills']);
    //single update Primary info
    Route::post('t-trips/{trip}/primary-update', [TTripController::class, 'updatePrimaryInfo']);
    //single update vehicle
    Route::post('t-trips/{trip}/vehicle-update', [TTripController::class, 'updateVehicleInfo']);
    //single add+update supplier bill
    Route::post('t-trips/{trip}/supplier-bills/add', [TTripController::class, 'addSupplierBills']);
    Route::post('t-trips/supplier-bills/update', [TTripController::class, 'updateSupplierBillByTripSupplier']);
    // Route::post('t-trips/{trip}/supplier-bills/update', [TTripController::class, 'updateSupplierBillByTripSupplier']);
    //single add+update expenses
    Route::post('trips/{trip}/expenses', [TTripController::class, 'addExpenses']);
    Route::post('t-trips/{trip}/expenses/update', [TTripController::class, 'updateExpenses']);
    //single add+update fuel issues
    Route::post('/trips/{trip}/fuels', [TTripController::class, 'addFuels']);
    Route::post('/trips/fuels/update', [TTripController::class, 'updateFuelIssueByTrip']);

    //single add+update+delete Fuel Oil Expenses
    Route::post('/trips/{trip}/oil-expense-action', [TTripController::class, 'oilExpenseAction']);

    //status update
    Route::post('t-trips/{trip}/status-update', [TTripController::class, 'statusUpdate']);

    // ✅ child single update (POST)
    Route::post('t-trips/{trip}', [TTripController::class, 'update']);
    Route::post('t-trips/{trip}/points/{point}', [TTripController::class, 'updatePoint']);
    Route::post('t-trips/{trip}/suspense-issues/{issue}', [TTripController::class, 'updateSuspenseIssue']);

    // (optional) delete single row
    Route::post('t-trips/{trip}/points/{point}/delete', [TTripController::class, 'deletePoint']);
    Route::post('t-trips/{trip}/supplier-bills/{bill}/delete', [TTripController::class, 'deleteSupplierBill']);
    Route::post('t-trips/{trip}/customer-bills/{bill}/delete', [TTripController::class, 'deleteCustomerBill']);



    Route::prefix('t-documents')->group(function () {
        Route::get('/', [TVehicleDocumentController::class, 'index']);
        Route::post('/', [TVehicleDocumentController::class, 'store']);
        Route::get('/{id}', [TVehicleDocumentController::class, 'show']);
        Route::post('/{id}', [TVehicleDocumentController::class, 'update']);
        Route::post('/{id}/status', [TVehicleDocumentController::class, 'updateStatus']);
        Route::delete('/{id}', [TVehicleDocumentController::class, 'destroy']);
    });
    Route::get('/get-area-active-list', [SettingAreaController::class, 'getAreaActiveList'])->name('getAreaActiveList');
    Route::prefix('setting-areas')->group(function () {
        Route::get('/', [SettingAreaController::class, 'index']);
        Route::post('/', [SettingAreaController::class, 'store']);
        Route::get('/{id}', [SettingAreaController::class, 'show']);
        Route::post('/{id}', [SettingAreaController::class, 'update']);
        Route::post('/{id}/status', [SettingAreaController::class, 'updateStatus']);
        Route::delete('/{id}', [SettingAreaController::class, 'destroy']);
    });

    Route::prefix('t-trip-points')->group(function () {
        Route::get('/', [TTripPointController::class, 'index']);
        Route::post('/', [TTripPointController::class, 'store']);
        Route::get('/{id}', [TTripPointController::class, 'show']);
        Route::post('/{id}', [TTripPointController::class, 'update']);
        Route::post('/{id}/status', [TTripPointController::class, 'updateStatus']);
        Route::delete('/{id}', [TTripPointController::class, 'destroy']);
    });


    Route::prefix('trip-supplier-bills')->group(function () {
        Route::get('/', [TripSupplierBillController::class, 'index']);
        Route::post('/', [TripSupplierBillController::class, 'store']);
        Route::get('/{id}', [TripSupplierBillController::class, 'show']);
        Route::post('/{id}', [TripSupplierBillController::class, 'update']);
        Route::post('/{id}/status', [TripSupplierBillController::class, 'updateStatus']);
        Route::delete('/{id}', [TripSupplierBillController::class, 'destroy']);
    });


    Route::prefix('trip-customer-bills')->group(function () {
        Route::get('/', [TripCustomerBillController::class, 'index']);
        Route::post('/', [TripCustomerBillController::class, 'store']);
        Route::get('/{id}', [TripCustomerBillController::class, 'show']);
        Route::post('/{id}', [TripCustomerBillController::class, 'update']);
        Route::post('/{id}/status', [TripCustomerBillController::class, 'updateStatus']);
        Route::delete('/{id}', [TripCustomerBillController::class, 'destroy']);
    });


    Route::get('payment-head-options', [TripSuspenseIssueController::class, 'getDriverBankHead']);
    Route::get('trip-suspense-issues/search', [TripSuspenseIssueController::class, 'search']);
    Route::prefix('trip-suspense-issues')->group(function () {
        Route::get('/', [TripSuspenseIssueController::class, 'index']);
        Route::post('/', [TripSuspenseIssueController::class, 'store']);
        Route::get('/{id}', [TripSuspenseIssueController::class, 'show']);
        Route::post('/{id}', [TripSuspenseIssueController::class, 'update']);
        Route::post('/{id}/status', [TripSuspenseIssueController::class, 'updateStatus']);
        Route::delete('/{id}', [TripSuspenseIssueController::class, 'destroy']);
    });

    Route::prefix('trip-expenses')->group(function () {
        Route::get('/', [TripExpenseController::class, 'index']);
        Route::post('/', [TripExpenseController::class, 'store']);
        Route::get('/{id}', [TripExpenseController::class, 'show']);
        Route::post('/{id}', [TripExpenseController::class, 'update']);
        Route::post('/{id}/status', [TripExpenseController::class, 'updateStatus']);
        Route::delete('/{id}', [TripExpenseController::class, 'destroy']);
    });

    Route::prefix('trip-suspense-settlements')->group(function () {
        Route::get('/', [TripSuspenseSettlementController::class, 'index']);
        Route::post('/', [TripSuspenseSettlementController::class, 'store']);
        Route::get('/{id}', [TripSuspenseSettlementController::class, 'show']);
        Route::post('/{id}', [TripSuspenseSettlementController::class, 'update']);
        Route::post('/{id}/status', [TripSuspenseSettlementController::class, 'updateStatus']);
        Route::delete('/{id}', [TripSuspenseSettlementController::class, 'destroy']);
    });

    Route::prefix('trip-incomes')->group(function () {
        Route::get('/', [TripIncomeController::class, 'index']);
        Route::post('/', [TripIncomeController::class, 'store']);
        Route::get('/{id}', [TripIncomeController::class, 'show']);
        Route::post('/{id}', [TripIncomeController::class, 'update']);
        // Route::post('/{id}/update', [TripIncomeController::class, 'update']);
        // Route::patch('/{id}/status', [TripIncomeController::class, 'updateStatus']);
        Route::post('/{id}/status', [TripIncomeController::class, 'updateStatus']);
        Route::delete('/{id}', [TripIncomeController::class, 'destroy']);
    });


    Route::prefix('t-workshops')->group(function () {
        Route::get('/', [TWorkshopController::class, 'index']);
        Route::post('/', [TWorkshopController::class, 'store']);
        Route::get('/{id}', [TWorkshopController::class, 'show']);
        Route::post('/{id}', [TWorkshopController::class, 'update']);
        Route::delete('/{id}', [TWorkshopController::class, 'destroy']);
        Route::post('/{id}/status', [TWorkshopController::class, 'updateStatus']);
    });


    Route::get('vehicle-maintenance-history/{vehicleId}', [TVehicleMaintenanceRequestController::class, 'getVehicleLastTwoMaintenanceData']);
    Route::get('vehicle-maintenance-valid-requests', [TVehicleMaintenanceRequestController::class, 'getValidMaintenanceRequests']);

    Route::prefix('t-vehicle-maintenance-requests')->group(function () {
        Route::get('/', [TVehicleMaintenanceRequestController::class, 'index']);
        Route::post('/', [TVehicleMaintenanceRequestController::class, 'store']);
        Route::get('/{id}', [TVehicleMaintenanceRequestController::class, 'show']);
        Route::post('/{id}', [TVehicleMaintenanceRequestController::class, 'update']);
        Route::delete('/{id}', [TVehicleMaintenanceRequestController::class, 'destroy']);
        Route::post('/{id}/status', [TVehicleMaintenanceRequestController::class, 'updateStatus']);
    });

    Route::get('/vehicle-maintenance-jobs/by-vehicle', [TVehicleMaintenanceJobController::class, 'getVehicleWiseLastSixMonthJobs']);
    Route::get('/vehicle-maintenance-jobs/{id}/movement-auto-fill', [TVehicleMaintenanceJobController::class, 'getMovementAutoFillFromMaintenanceJob']);
    Route::get('v-maintenance-jobs/last-ten-part-history', [TVehicleMaintenanceJobController::class, 'lastTenPartHistory']);

    Route::prefix('t-vehicle-maintenance-jobs')->group(function () {
        Route::get('/', [TVehicleMaintenanceJobController::class, 'index']);
        Route::post('/', [TVehicleMaintenanceJobController::class, 'store']);
        Route::get('/{id}', [TVehicleMaintenanceJobController::class, 'show']);
        Route::post('/{id}', [TVehicleMaintenanceJobController::class, 'update']);
        Route::delete('/{id}', [TVehicleMaintenanceJobController::class, 'destroy']);
        Route::post('/{id}/status', [TVehicleMaintenanceJobController::class, 'updateStatus']);
    });

    Route::prefix('inventory-serials')->group(function () {
        Route::get('/', [InventorySerialController::class, 'index']);
        Route::post('/', [InventorySerialController::class, 'store']);
        Route::get('/{id}', [InventorySerialController::class, 'show']);
        Route::post('/{id}', [InventorySerialController::class, 'update']);
        Route::delete('/{id}', [InventorySerialController::class, 'destroy']);
        Route::post('/{id}/status', [InventorySerialController::class, 'updateStatus']);
    });

    Route::get('f-issues/last-five', [FuelIssueController::class, 'lastFiveByVehicle']);
    Route::prefix('fuel-issues')->group(function () {
        Route::get('/', [FuelIssueController::class, 'index']);
        Route::post('/', [FuelIssueController::class, 'store']);
        Route::get('/{id}', [FuelIssueController::class, 'show']);
        Route::post('/{id}', [FuelIssueController::class, 'update']);
        Route::post('/{id}/status', [FuelIssueController::class, 'updateStatus']);
        Route::delete('/{id}', [FuelIssueController::class, 'destroy']);
    });

    Route::prefix('t-vehicle-kmpl-sets')->group(function () {
        Route::get('/', [TVehicleKmplController::class, 'index']);
        Route::post('/', [TVehicleKmplController::class, 'store']);
        Route::get('/{id}', [TVehicleKmplController::class, 'show']);
        Route::post('/{id}', [TVehicleKmplController::class, 'update']);
        Route::delete('/{id}', [TVehicleKmplController::class, 'destroy']);
        Route::post('/{id}/status', [TVehicleKmplController::class, 'updateStatus']);
    });

    Route::prefix('t-fuels')->group(function () {
        Route::get('/', [FuelController::class, 'index']);
        Route::post('/', [FuelController::class, 'store']);
        Route::get('/{id}', [FuelController::class, 'show']);
        Route::post('/{id}', [FuelController::class, 'update']);
        Route::delete('/{id}', [FuelController::class, 'destroy']);
    });

    Route::prefix('issue-types')->group(function () {
        Route::get('/', [IssueTypeController::class, 'index']);
        Route::post('/', [IssueTypeController::class, 'store']);
        Route::get('/{id}', [IssueTypeController::class, 'show']);
        Route::post('/{id}', [IssueTypeController::class, 'update']);
        Route::delete('/{id}', [IssueTypeController::class, 'destroy']);
    });

    Route::get('/approved-trips', [TripSuspenseIssueController::class, 'approvedTrips']);
    Route::get('/approved-drivers', [TripSuspenseIssueController::class, 'approvedDrivers']);
    Route::get('/approved-vehicles', [TripSuspenseIssueController::class, 'approvedVehicles']);

    //brand
    Route::apiResource('brands', BrandController::class);

    // TVehicleItemStock
    Route::get('v-item-stocks/personal-items', [TVehicleItemStockController::class, 'personalItems']);
    Route::get('vehicle-item-stocks', [TVehicleItemStockController::class, 'index']);

    // TVehicleItemMovement
    Route::get('v-movements/last-ten-history', [TVehicleItemMovementController::class, 'lastTenHistory']);
    Route::get('vehicle-item-movements', [TVehicleItemMovementController::class, 'index']);
    Route::prefix('vehicle-item-movements')->group(function () {
        Route::get('/', [TVehicleItemMovementController::class, 'index']);
        Route::post('/', [TVehicleItemMovementController::class, 'store']);
        Route::get('/{id}', [TVehicleItemMovementController::class, 'show']);
        Route::post('/{id}', [TVehicleItemMovementController::class, 'update']);
        Route::delete('/{id}', [TVehicleItemMovementController::class, 'destroy']);
        Route::post('/{id}/status', [TVehicleItemMovementController::class, 'updateStatus']);
    });


    //ItemStocks filter
    Route::get('/subcategories/{categoryId}', [SubCategoryController::class, 'getByCategory']);
    Route::get('/childcategories/{subCategoryId}', [ChildCategoryController::class, 'getBySubCategory']);
    Route::get('/products/by-child/{childCategoryId}', [ProductController::class, 'getByFChildCategory']);

    //vehicle type
    Route::apiResource('t-vehicle-types', TVehicleTypeController::class);


    // store request
    Route::get('store-requests/product-history', [TStoreRequestController::class, 'productHistory']);
    Route::prefix('t-store-requests')->group(function () {
        Route::get('/', [TStoreRequestController::class, 'index']);
        Route::post('/', [TStoreRequestController::class, 'store']);
        Route::get('/{id}', [TStoreRequestController::class, 'show']);
        Route::post('/{id}', [TStoreRequestController::class, 'update']);
        Route::delete('/{id}', [TStoreRequestController::class, 'destroy']);
        Route::post('/{id}/status', [TStoreRequestController::class, 'statusUpdate']);
    });

    Route::get('t-vehicle-categories', [TVehicleCategoryController::class, 'index']);

    Route::prefix('vehicle-fuel-balances')->group(function () {
        Route::get('/', [TVehicleFuelBalanceController::class, 'index']);
    });


    //  Report
    Route::get('transport-dashboard-report', [TransportDashboardReportController::class, 'index']);

    Route::get('reports/vehicle-dashboard', [VehicleDashboardReportController::class, 'index']);

    Route::get('/reports/maintenance-dashboard', [MaintenanceDashboardReportController::class, 'index']);

    Route::get('/reports/accounts-dashboard', [AccountsDashboardReportController::class, 'index']);

    Route::get('/reports/gps-dashboard', [GpsDashboardReportController::class, 'index']);

    Route::get('reports/customer-bill-wise', [TripCustomerBillWiseReportController::class, 'index']);

    Route::get('reports/supplier-bill-wise', [TripSupplierBillWiseReportController::class, 'index']);

    Route::get('reports/vehicle-wise', [TripVehicleWiseReportController::class, 'index']);

    Route::get('reports/driver-bill-wise', [TripDriverBillReportController::class, 'index']);

    Route::get('reports/fuel-bill-wise', [TripFuelBillWiseReportController::class, 'index']);

    Route::get('reports/expense-bill-wise', [TripExpenseBillWiseReportController::class, 'index']);

    Route::get('reports/outside-fuel-expense-wise', [TripOutsideFuelExpenseReportController::class, 'index']);

    Route::get('reports/maintenance-general', [MaintenanceGeneralReportController::class, 'index']);

    Route::get('reports/maintenance-vehicle-wise', [MaintenanceVehicleWiseReportController::class, 'index']);

    Route::get('reports/maintenance-cost-wise', [MaintenanceCostWiseReportController::class, 'index']);

    // Single Fuel Issue Report
    Route::get('fuel-issue-report', [FuelIssueReportController::class, 'index']);

    //
    Route::get('integration/transport/sector-stock', [TransportIntegrationController::class, 'getSectorStock']);
    Route::get('vehicle-issue-summary',[TVehicleMaintenanceJobController::class, 'getVehicleIssueSummary']);
    Route::get('vehicle-issue-details',[TVehicleMaintenanceJobController::class, 'getVehicleIssueDetails']);
});
