<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $statements = [
        <<<'SQL'
CREATE OR REPLACE VIEW chartof_account_view AS  SELECT account_ledger_name.id,
    account_ledger_name.name,
    account_ledger_name.code,
    account_ledger_name."groupId",
    account_ledger_name."subGroupId",
    account_ledger_name.description,
    account_ledger_name.deleted_at,
    account_ledger_name.created_at,
    account_ledger_name.updated_at,
    account_ledger_name.company_id,
    account_ledger_name."classId",
    account_ledger_name.nature,
    account_ledger_name.opening_balance,
    account_ledger_name.current_balance,
    account_ledger_name.is_active,
    account_ledger_name.is_posting_allowed,
    account_ledger_name."partyId",
    account_ledger_name."partyType",
    account_ledger_name."chicksCurrentBalance",
    account_ledger_name."othersPCurrentBalance",
    account_sub_groups.name AS "subGroupName",
    account_groups.name AS "groupName",
    account_class.name AS "className"
   FROM account_ledger_name
     JOIN account_sub_groups ON account_sub_groups.id = account_ledger_name."subGroupId"
     JOIN account_groups ON account_groups.id = account_ledger_name."groupId"
     JOIN account_class ON account_class.id = account_groups."classId"
SQL,
        <<<'SQL'
CREATE OR REPLACE VIEW dealer_account_ledger_view AS  SELECT dealers.id AS "dealerId",
    dealers."tradeName",
    dealers."dealerCode",
    dealers."dealerType",
    dealers."zoneId",
    dealers."dealerGroup",
    account_ledger_name.current_balance,
    account_ledger_name."chicksCurrentBalance",
    account_ledger_name."othersPCurrentBalance",
    account_ledger_name.id AS "chartOfHeadId"
   FROM dealers
     JOIN account_ledger_name ON account_ledger_name."partyId" = dealers.id
  WHERE account_ledger_name."partyType"::text = 'D'::text
SQL,
        <<<'SQL'
CREATE OR REPLACE VIEW dealer_view AS  SELECT d.id AS dealer_id,
    d."dealerCode",
    d."dealerType",
    d."tradeName",
    d."tradeNameBn",
    d."contactPerson",
    d.address,
    d."addressBn",
    d."shippingAddress",
    d."zoneId",
    z."zoneName" AS zone_name,
    d."divisionId",
    dv.name AS division_name,
    d."districtId",
    ds.name AS district_name,
    d."upazilaId",
    u.name AS upazila_name,
    d.phone,
    d.email,
    d."tradeLicenseNo",
    d."isDueable",
    d."dueLimit",
    d."referenceBy",
    d."openingBalance",
    d."salesPerson",
    d.guarantor,
    d."guarantorPerson",
    d."guarantorByCheck",
    d."dealerGroup",
    d."crBy",
    created_user.name AS createdbyname,
    d."appBy",
    approved_user.name AS appbyname,
    d.status,
    d.created_at,
    d.updated_at,
    d.deleted_at
   FROM dealers d
     LEFT JOIN zones z ON d."zoneId" = z.id
     LEFT JOIN divisions dv ON d."divisionId" = dv.id
     LEFT JOIN districts ds ON d."districtId" = ds.id
     LEFT JOIN upazilas u ON d."upazilaId" = u.id
     LEFT JOIN users created_user ON created_user.id = d."crBy"
     LEFT JOIN users approved_user ON approved_user.id = d."appBy"
SQL,
        <<<'SQL'
CREATE OR REPLACE VIEW sectors_view AS  SELECT sectors.id,
    sectors."companyId",
    companies."nameEn" AS companyname,
    sectors.name,
    sectors."isFarm",
    sectors."isSalesPoint",
    sectors."salesPointName",
    sectors."feedDepotCost",
    sectors."chicksDepotCost",
    sectors."sectorType",
    sectors."inchargeName",
    sectors."inchargePhone",
    sectors."inchargeAddress",
    sectors.description,
    sectors.status,
    sectors.created_at,
    sectors.updated_at
   FROM sectors
     LEFT JOIN companies ON companies.id = sectors."companyId"
  WHERE sectors.deleted_at IS NULL
SQL,
        <<<'SQL'
CREATE OR REPLACE VIEW view_all_chart_of_head_transactions AS  SELECT transactions.id,
    transactions."chartOfHeadId",
    transactions."companyId",
    transactions."voucherNo",
    transactions."voucherType",
    transactions."voucherDate",
    transactions.note,
    transactions.debit,
    transactions.credit,
    transactions.status,
    transactions."createdBy",
    transactions."modifiedBy",
    transactions.deleted_at,
    transactions.created_at,
    transactions.updated_at,
    transactions."trCategory",
    account_ledger_name.name,
    account_ledger_name.code,
    account_ledger_name."partyId",
    account_ledger_name."partyType",
    companies."nameEn" AS companyname
   FROM transactions
     JOIN account_ledger_name ON account_ledger_name.id = transactions."chartOfHeadId"
     LEFT JOIN companies ON companies.id = transactions."companyId"
  WHERE transactions.deleted_at IS NULL
SQL,
        <<<'SQL'
CREATE OR REPLACE VIEW view_bank_transactions AS  SELECT transactions.id,
    transactions."chartOfHeadId",
    transactions."companyId",
    transactions."voucherNo",
    transactions."voucherType",
    transactions."voucherDate",
    transactions.note,
    transactions.debit,
    transactions.credit,
    transactions.status,
    transactions."createdBy",
    transactions."modifiedBy",
    transactions.deleted_at,
    transactions.created_at,
    transactions.updated_at,
    account_ledger_name.name AS bankname,
    account_ledger_name.code AS bankcode,
    account_ledger_name.current_balance AS currentbalance,
    companies."nameEn" AS companyname
   FROM transactions
     JOIN account_ledger_name ON account_ledger_name.id = transactions."chartOfHeadId"
     LEFT JOIN companies ON companies.id = transactions."companyId"
  WHERE account_ledger_name."partyType"::text = 'B'::text
SQL,
        <<<'SQL'
CREATE OR REPLACE VIEW view_dealer_wise_transactions AS  SELECT transactions.id,
    transactions."chartOfHeadId",
    transactions."companyId",
    transactions."voucherNo",
    transactions."voucherType",
    transactions."voucherDate",
    transactions.note,
    transactions.debit,
    transactions.credit,
    transactions.status,
    transactions."createdBy",
    transactions."modifiedBy",
    transactions.deleted_at,
    transactions.created_at,
    transactions.updated_at,
    account_ledger_name.name,
    account_ledger_name.code,
    account_ledger_name."partyId",
    companies."nameEn"
   FROM transactions
     JOIN account_ledger_name ON account_ledger_name.id = transactions."chartOfHeadId"
     JOIN companies ON companies.id = transactions."companyId"
  WHERE account_ledger_name."partyType"::text = 'D'::text
SQL,
        <<<'SQL'
CREATE OR REPLACE VIEW view_payment_receive_infos AS  SELECT pri.id,
    pri."voucherNo",
    pri."companyId",
    c."nameEn" AS companyname,
    pri."recType",
    pri."chartOfHeadId",
    coa."tradeName" AS chartofheadname,
    pri.amount,
    pri."recDate",
    pri."paymentType",
    bank."bankName" AS bankname,
    pri."paymentMode",
    pri."paymentFor",
    pt.name AS paymentforname,
    pri."invoiceType",
    pri."checkNo",
    pri."checkDate",
    pri."trxId",
    pri.ref,
    pri.status,
    pri."createdBy",
    created_user.name AS createdbyname,
    pri."modifiedBy",
    pri."deletedBy",
    pri.note,
    pri."appBy",
    approved_user.name AS appbyname,
    pri.created_at,
    pri.updated_at,
    pri.deleted_at
   FROM payment_receive_infos pri
     LEFT JOIN companies c ON c.id = pri."companyId"
     LEFT JOIN dealers coa ON coa.id = pri."chartOfHeadId"
     LEFT JOIN users created_user ON created_user.id = pri."createdBy"
     LEFT JOIN users approved_user ON approved_user.id = pri."appBy"
     LEFT JOIN bank_lists bank ON bank.id = pri."paymentType"
     LEFT JOIN payment_types pt ON pt.id = pri."paymentFor"
SQL,
        ];

        // Views can depend on other views; run several passes until stable.
        for ($pass = 0; $pass < 4; $pass++) {
            foreach ($statements as $sql) {
                try {
                    DB::statement($sql);
                } catch (\Throwable $e) {
                    // retried in the next pass
                }
            }
        }
    }

    public function down(): void
    {
        // Views are infrastructure for reports; nothing to drop here.
    }
};
