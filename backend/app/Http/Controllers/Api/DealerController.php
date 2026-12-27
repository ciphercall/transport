<?php

namespace App\Http\Controllers\Api;

use App\Models\Dealer;
use Illuminate\Http\Request;
use App\Http\Requests\DealerRequest;
use App\Http\Resources\DealerResource;
use App\Http\Controllers\Controller;
use App\Models\AccountLedgerName;
use App\Services\AddAccountLedgerService;
use Illuminate\Support\Facades\DB;
use App\Services\CacheService;

class DealerController extends Controller
{
  private $dealerAccountLedger;
  protected $cacheService;

  public function __construct(AddAccountLedgerService $dealerAccountLedger,CacheService $cacheService)
  {
    $this->dealerAccountLedger = $dealerAccountLedger;
    $this->cacheService = $cacheService;
  }

  public function index(Request $request)
  {

    $dealerCode = $request->dealerCode ?? null;
    $bnEnName = $request->bnEnName ?? null;
    $phone = $request->phone ?? null;
    $zoneId = $request->zoneId ?? null;
    $districtId = $request->districtId ?? null;
    $dealerType = $request->dealerType ?? null;
    $dealerGroup = $request->dealerGroup ?? null;
    $status = $request->status ?? null;


    $query = Dealer::query();

    // Filter by dealerCode
    if ($dealerCode) {
      $query->where('dealerCode', 'LIKE', '%' . $dealerCode . '%');
    }

    //Filter by tradeName
    if (!empty($bnEnName)) {
      $query->where(function ($query) use ($bnEnName) {
        $query->where('tradeName', 'LIKE', '%' . $bnEnName . '%')
          ->orWhere('tradeNameBn', 'LIKE', '%' . $bnEnName . '%');
      });
    }
    //Filter by phone
    if ($phone) {
      $query->where('phone', 'LIKE', '%' . $phone . '%');
    }

    //Filter by zoneId
    if ($zoneId) {
      $query->where('zoneId', $zoneId);
    }

    //Filter by districtId
    if ($districtId) {
      $query->where('districtId', $districtId);
    }

    //Filter by dealerType
    if ($dealerType) {
      $query->where('dealerType', 'LIKE', '%' . $dealerType . '%');
    }

    //Filter by dealerGroup
    if ($dealerGroup) {
      $query->where('dealerGroup', 'LIKE', '%' . $dealerGroup . '%');
    }
    // Filter by status
    if ($status) {
      $query->where('status', $status);
    }

    // Fetch dealers with eager loading of related data
    $dealers = $query->latest()->get();

    // Check if any dealers found
    if ($dealers->isEmpty()) {
      return response()->json(['success' => true, 'data' => [], 'meta' => ['total' => 0]], 200);
    }

    // Use the DealerResource to transform the data
    $transformedDealers = DealerResource::collection($dealers);

    // Return dealers transformed with the resource
    return response()->json([
      'message' => 'Success!',
      'data' => $transformedDealers
    ], 200);
  }

  public function store(DealerRequest $request)
  {
    DB::beginTransaction();
    try {
      $dealer = new Dealer();
      $dealer->dealerCode = $request->dealerCode;
      $dealer->dealerType = $request->dealerType;
      $dealer->tradeName = $request->tradeName;
      $dealer->tradeNameBn = $request->tradeNameBn;
      $dealer->contactPerson = $request->contactPerson;
      $dealer->address = $request->address;
      $dealer->addressBn = $request->addressBn;
      $dealer->shippingAddress = $request->shippingAddress;
      $dealer->zoneId = $request->zoneId;
      $dealer->divisionId = $request->divisionId;
      $dealer->districtId = $request->districtId;
      $dealer->upazilaId = $request->upazilaId;
      $dealer->phone = $request->phone;
      $dealer->email = $request->email;
      $dealer->tradeLicenseNo = $request->tradeLicenseNo;
      $dealer->isDueable = strtolower($request->isDueable) == 'yes';
      $dealer->dueLimit = $request->dueLimit;
      $dealer->referenceBy = $request->referenceBy;
      $dealer->salesPerson = $request->salesPerson;
      $dealer->openingBalance = $request->openingBalance;
      $dealer->guarantor = $request->guarantor;
      $dealer->guarantorPerson = $request->guarantorPerson;
      $dealer->guarantorByCheck = json_encode($request->guarantorByCheck);
      $dealer->dealerGroup = $request->dealerGroup;
      $dealer->crBy = auth()->id();
      $dealer->status = 'inactive';

      $dealer->save();
      $this->cacheService->clearAllCache();

    //   $this->dealerAccountLedger->addAccountLedger($request->tradeName, $dealer->dealerCode, 2, 2, 'Receivable Account', null, 1, 'Debit', 0, 0,true, true, $dealer->id, 'D');
      DB::commit();
      // dd($dealer);
      return response()->json([
        'message' => 'Partner created successfully',
        'data' => new DealerResource($dealer),
      ], 200);
    } catch (\Exception $e) {
      DB::rollBack();
      // Handle the exception here
      return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
  }


  public function show($id)
  {
    $dealer = Dealer::find($id);

    if (!$dealer) {
      return response()->json(['message' => 'Dealer not found'], 404);
    }
    return new DealerResource($dealer);
  }

  public function updateOld(DealerRequest $request, $id)
  {
      DB::beginTransaction();
      try {
          $dealer = Dealer::find($id);

          if (!$dealer) {
              return response()->json(['message' => 'Dealer not found.'], 404);
          }

          $oldTradeName = $dealer->tradeName;

          $dealer->dealerType = $request->dealerType;
          $dealer->tradeName = $request->tradeName;
          $dealer->tradeNameBn = $request->tradeNameBn;
          $dealer->contactPerson = $request->contactPerson;
          $dealer->address = $request->address;
          $dealer->addressBn = $request->addressBn;
          $dealer->shippingAddress = $request->shippingAddress;
          $dealer->zoneId = $request->zoneId;
          $dealer->divisionId = $request->divisionId;
          $dealer->districtId = $request->districtId;
          $dealer->upazilaId = $request->upazilaId !== null ? (is_numeric($request->upazilaId) ? (int) $request->upazilaId : null) : null;
          $dealer->phone = $request->phone;
          $dealer->email = $request->email;
          $dealer->tradeLicenseNo = $request->tradeLicenseNo;
          $dealer->isDueable = strtolower($request->isDueable) == 'yes';
          $dealer->dueLimit = $request->dueLimit;
          $dealer->referenceBy = $request->referenceBy;
          $dealer->salesPerson = $request->salesPerson;
          $dealer->openingBalance = $request->openingBalance;
          $dealer->guarantor = $request->guarantor;
          $dealer->guarantorPerson = $request->guarantorPerson;
          $dealer->guarantorByCheck = json_encode($request->guarantorByCheck);
          $dealer->dealerGroup = $request->dealerGroup;
          $dealer->status = $request->status;

          $dealer->update();
          $this->cacheService->clearAllCache();

          // ✅ Update ledger name if tradeName changed
          if ($oldTradeName !== $dealer->tradeName) {
              AccountLedgerName::where('partyId', $dealer->id)
                  ->where('partyType', 'D')
                  ->update(['name' => $dealer->tradeName]);
          }

          $ledger = AccountLedgerName::where('partyId', $dealer->id)
          ->where('partyType', 'D')
          ->first();



         // ✅ Update opening balance in PF or FF
            $dealerOpening = floatval($dealer->openingBalance ?? 0);

            if (in_array($dealer->dealerGroup, ['Feed And Chicks', 'Feed'])) {
                $pfLedger = AccountLedgerName::where('name', 'Opening Balance (PF)')
                    ->where('id', 287)->first();

                if ($pfLedger) {
                    $pfLedger->current_balance += $dealerOpening;
                    $pfLedger->save();
                }
            }

            if ($dealer->dealerGroup === 'Egg') {
                $ffLedger = AccountLedgerName::where('name', 'Opening Balance (FF)')
                    ->where('id', 68)->first();

                if ($ffLedger) {
                    $ffLedger->current_balance += $dealerOpening;
                    $ffLedger->save();
                }
            }
      if ($ledger && ($ledger->opening_balance === null || $ledger->opening_balance == 0)) {
          $dealerOpening = floatval($dealer->openingBalance ?? 0);
          $ledger->opening_balance = $dealerOpening;
          $ledger->current_balance = floatval($ledger->current_balance) + $dealerOpening;
          $ledger->save();
      }


          // ✅ Create ledger if not exists and dealer is active
          if ($dealer->status === 'active' && !$ledger) {
              $this->dealerAccountLedger->addAccountLedger(
                  $dealer->tradeName,
                  $dealer->dealerCode,
                  2, 2, 'Receivable Account',
                  null, 1, 'Debit', 0, 0,
                  true, true, $dealer->id, 'D'
              );
          }

          DB::commit();

          return response()->json([
              'message' => 'Dealer Updated successfully',
              'data' => new DealerResource($dealer),
          ], 200);
      } catch (\Exception $e) {
          DB::rollBack();
          return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
      }
  }
  public function update00(DealerRequest $request, $id)
  {
      DB::beginTransaction();
      try {
          $dealer = Dealer::find($id);

          if (!$dealer) {
              return response()->json(['message' => 'Dealer not found.'], 404);
          }

          $oldTradeName = $dealer->tradeName;

          $dealer->dealerType = $request->dealerType;
          $dealer->tradeName = $request->tradeName;
          $dealer->tradeNameBn = $request->tradeNameBn;
          $dealer->contactPerson = $request->contactPerson;
          $dealer->address = $request->address;
          $dealer->addressBn = $request->addressBn;
          $dealer->shippingAddress = $request->shippingAddress;
          $dealer->zoneId = $request->zoneId;
          $dealer->divisionId = $request->divisionId;
          $dealer->districtId = $request->districtId;
          $dealer->upazilaId = $request->upazilaId !== null ? (is_numeric($request->upazilaId) ? (int) $request->upazilaId : null) : null;
          $dealer->phone = $request->phone;
          $dealer->email = $request->email;
          $dealer->tradeLicenseNo = $request->tradeLicenseNo;
          $dealer->isDueable = strtolower($request->isDueable) == 'yes';
          $dealer->dueLimit = $request->dueLimit;
          $dealer->referenceBy = $request->referenceBy;
          $dealer->salesPerson = $request->salesPerson;
          $dealer->openingBalance = $request->openingBalance;
          $dealer->guarantor = $request->guarantor;
          $dealer->guarantorPerson = $request->guarantorPerson;
          $dealer->guarantorByCheck = json_encode($request->guarantorByCheck);
          $dealer->dealerGroup = $request->dealerGroup;
          $dealer->status = $request->status;

          $dealer->update();
          $this->cacheService->clearAllCache();

          //  partyType mapping (Customer/Partner = Dealer(D), Supplier/Transporter = Vendor(V))
          $desiredPartyType = 'D';
          if (in_array($dealer->dealerGroup, ['Supplier', 'Transporter'])) {
              $desiredPartyType = 'V';
          } elseif (in_array($dealer->dealerGroup, ['Customer', 'Partner'])) {
              $desiredPartyType = 'D';
          }

          // Update ledger name if tradeName changed (D/V)
          if ($oldTradeName !== $dealer->tradeName) {
              AccountLedgerName::where('partyId', $dealer->id)
                  ->whereIn('partyType', ['D', 'V'])
                  ->update(['name' => $dealer->tradeName]);
          }

          // Find ledger (prefer desired partyType)
          $ledger = AccountLedgerName::where('partyId', $dealer->id)
              ->where('partyType', $desiredPartyType)
              ->first();

          if (!$ledger) {
              $ledger = AccountLedgerName::where('partyId', $dealer->id)
                  ->whereIn('partyType', ['D', 'V'])
                  ->first();

              //  If exists but wrong type, update to desired
              if ($ledger && $ledger->partyType !== $desiredPartyType) {
                  $ledger->partyType = $desiredPartyType;
                  $ledger->save();
              }
          }

          //  Update opening balance in PF
          $dealerOpening = floatval($dealer->openingBalance ?? 0);

          if (in_array($dealer->dealerGroup, ['Customer', 'Partner'])) {
              $pfLedger = AccountLedgerName::where('name', 'Opening Balance (PF)')
                  ->where('id', 287)->first();

              if ($pfLedger) {
                  $pfLedger->current_balance += $dealerOpening;
                  $pfLedger->save();
              }
          }

          //  Set opening balance only once
          if ($ledger && ($ledger->opening_balance === null || $ledger->opening_balance == 0)) {
              $ledger->opening_balance = $dealerOpening;
              $ledger->current_balance = floatval($ledger->current_balance) + $dealerOpening;
              $ledger->save();
          }

          //  Create ledger if not exists and dealer is active
          if ($dealer->status === 'active' && !$ledger) {

              // Dealer(D)=Receivable/Debit, Vendor(V)=Payable/Credit
              $accountType  = ($desiredPartyType === 'V') ? 'Payable Account' : 'Receivable Account';
              $balanceNature = ($desiredPartyType === 'V') ? 'Credit' : 'Debit';

              $this->dealerAccountLedger->addAccountLedger(
                  $dealer->tradeName,
                  $dealer->dealerCode,
                  2, 2, $accountType,
                  null, 1, $balanceNature, 0, 0,
                  true, true, $dealer->id, $desiredPartyType
              );
          }

          DB::commit();

          return response()->json([
              'message' => 'Dealer Updated successfully',
              'data' => new DealerResource($dealer),
          ], 200);

      } catch (\Exception $e) {
          DB::rollBack();
          return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
      }
  }


  public function update(DealerRequest $request, $id)
{
    DB::beginTransaction();
    try {
        $dealer = Dealer::find($id);

        if (!$dealer) {
            return response()->json(['message' => 'Dealer not found.'], 404);
        }

        $oldTradeName = $dealer->tradeName;

        $dealer->dealerType = $request->dealerType;
        $dealer->tradeName = $request->tradeName;
        $dealer->tradeNameBn = $request->tradeNameBn;
        $dealer->contactPerson = $request->contactPerson;
        $dealer->address = $request->address;
        $dealer->addressBn = $request->addressBn;
        $dealer->shippingAddress = $request->shippingAddress;
        $dealer->zoneId = $request->zoneId;
        $dealer->divisionId = $request->divisionId;
        $dealer->districtId = $request->districtId;
        $dealer->upazilaId = $request->upazilaId !== null ? (is_numeric($request->upazilaId) ? (int) $request->upazilaId : null) : null;
        $dealer->phone = $request->phone;
        $dealer->email = $request->email;
        $dealer->tradeLicenseNo = $request->tradeLicenseNo;
        $dealer->isDueable = strtolower($request->isDueable) == 'yes';
        $dealer->dueLimit = $request->dueLimit;
        $dealer->referenceBy = $request->referenceBy;
        $dealer->salesPerson = $request->salesPerson;
        $dealer->openingBalance = $request->openingBalance;
        $dealer->guarantor = $request->guarantor;
        $dealer->guarantorPerson = $request->guarantorPerson;
        $dealer->guarantorByCheck = json_encode($request->guarantorByCheck);
        $dealer->dealerGroup = $request->dealerGroup;
        $dealer->status = $request->status;

        $dealer->update();
        $this->cacheService->clearAllCache();

        //  partyType mapping (Customer/Partner = Dealer(D), Supplier/Transporter = Vendor(V))
        $desiredPartyType = 'D';
        if (in_array($dealer->dealerGroup, ['Supplier', 'Transporter'])) {
            $desiredPartyType = 'V';
        } elseif (in_array($dealer->dealerGroup, ['Customer', 'Partner'])) {
            $desiredPartyType = 'D';
        }

        // Update ledger name if tradeName changed (D/V)
        if ($oldTradeName !== $dealer->tradeName) {
            AccountLedgerName::where('partyId', $dealer->id)
                ->whereIn('partyType', ['D', 'V'])
                ->update(['name' => $dealer->tradeName]);
        }

        // Find ledger (prefer desired partyType)
        $ledger = AccountLedgerName::where('partyId', $dealer->id)
            ->where('partyType', $desiredPartyType)
            ->first();

        if (!$ledger) {
            $ledger = AccountLedgerName::where('partyId', $dealer->id)
                ->whereIn('partyType', ['D', 'V'])
                ->first();

            //  If exists but wrong type, update to desired
            if ($ledger && $ledger->partyType !== $desiredPartyType) {
                $ledger->partyType = $desiredPartyType;
                $ledger->save();
            }
        }

        //  Update opening balance in PF
        $dealerOpening = floatval($dealer->openingBalance ?? 0);

        // if (in_array($dealer->dealerGroup, ['Customer', 'Partner'])) {
        //     $pfLedger = AccountLedgerName::where('name', 'Opening Balance (PF)')
        //         ->where('id', 287)->first();

        //     if ($pfLedger) {
        //         $pfLedger->current_balance += $dealerOpening;
        //         $pfLedger->save();
        //     }
        // }

        //  Receivable PF (Customers)
        if (in_array($dealer->dealerGroup, ['Customer', 'Partner'])) {
            $pfLedger = AccountLedgerName::where('id', 287)
                ->where('name', 'Opening Balance (PF)')
                ->first();

            if ($pfLedger) {
                $pfLedger->current_balance += $dealerOpening;
                $pfLedger->save();
            }
        }

        // Payable PF (Vendors)
        if (in_array($dealer->dealerGroup, ['Supplier', 'Transporter'])) {
            $pfPayable = AccountLedgerName::where('id', 288)
                ->where('name', 'Opening Balance (PF) - Payables')
                ->first();

            if ($pfPayable) {
                $pfPayable->current_balance += $dealerOpening;
                $pfPayable->save();
            }
        }

        //  Set opening balance only once
        if ($ledger && ($ledger->opening_balance === null || $ledger->opening_balance == 0)) {
            $ledger->opening_balance = $dealerOpening;
            $ledger->current_balance = floatval($ledger->current_balance) + $dealerOpening;
            $ledger->save();
        }

        //  Create ledger if not exists and dealer is active
        if ($dealer->status === 'active' && !$ledger) {


            if ($desiredPartyType === 'V') {
                $classId   = 5;
                $groupId   = 1;
                $subGroup  = 'Payable Account';
                $companyId = 2;
                $nature    = 'Credit';
            } else {
                $classId   = 2;
                $groupId   = 2;
                $subGroup  = 'Receivable Account';
                $companyId = 1;
                $nature    = 'Debit';
            }

            $this->dealerAccountLedger->addAccountLedger(
                $dealer->tradeName,
                $dealer->dealerCode,
                $classId,
                $groupId,
                $subGroup,
                null,
                $companyId,
                $nature,
                $dealerOpening,
                0,
                true,
                true,
                $dealer->id,
                $desiredPartyType
            );
        }

        DB::commit();

        return response()->json([
            'message' => 'Dealer Updated successfully',
            'data' => new DealerResource($dealer),
        ], 200);

    } catch (\Exception $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

public function statusUpdate00(Request $request, $id)
{
    DB::beginTransaction();

    try {
        $dealer = Dealer::find($id);

        if (!$dealer) {
            return response()->json(['message' => 'Partner not found.'], 404);
        }

        //  Update status
        $dealer->status = $request->status;
        $dealer->appBy  = auth()->id();
        $dealer->save();
        $this->cacheService->clearAllCache();

        //  Only when ACTIVE
        if ($dealer->status === 'active') {

            $partnerType  = $dealer->dealerGroup; // Supplier /Transporter / Customer / Partner etc
            $opening      = floatval($dealer->openingBalance ?? 0);

            $vendorGroups = ['Supplier', 'Transporter'];
            $dealerGroups = ['Customer', 'Partner']; // Only these are Dealer (D)

            //  partyType decide
            $desiredPartyType = in_array($partnerType, $vendorGroups) ? 'V' : 'D';

            //  Find any existing ledger (D/V )
            $anyLedger = AccountLedgerName::where('partyId', $dealer->id)
                ->whereIn('partyType', ['D', 'V'])
                ->first();

            //  If ledger exists but wrong partyType, update it
            if ($anyLedger && $anyLedger->partyType !== $desiredPartyType) {
                $anyLedger->partyType = $desiredPartyType;
                $anyLedger->save();
            }

            // Now get correct type ledger
            $ledger = AccountLedgerName::where('partyId', $dealer->id)
                ->where('partyType', $desiredPartyType)
                ->first();

            // ----------------------------
            // Vendor Ledger Logic (V)
            // ----------------------------
            if ($desiredPartyType === 'V') {

                if (!$ledger) {
                    $this->dealerAccountLedger->addAccountLedger(
                        $dealer->tradeName,
                        $dealer->dealerCode,
                        5, 1, 'Payable Account',              // Vendor Class/Group/SubGroup (unchanged)
                        null,
                        2,
                        'Credit',
                        $opening,
                        0,
                        true,
                        true,
                        $dealer->id,
                        'V'
                    );
                }
            }

            // ----------------------------
            //  Dealer / Customer Ledger Logic (D)
            // ----------------------------
            else {

                if (!$ledger) {
                    $this->dealerAccountLedger->addAccountLedger(
                        $dealer->tradeName,
                        $dealer->dealerCode,
                        2, 2, 'Receivable Account',
                        null,
                        1,
                        'Debit',
                        $opening,
                        0,
                        true,
                        true,
                        $dealer->id,
                        'D'
                    );
                }

                //  PF Opening Balance Logic (only Customer/Partner)
                if (in_array($dealer->dealerGroup, ['Customer', 'Partner'])) {

                    $pfLedger = AccountLedgerName::where('id', 287)
                        ->where('name', 'Opening Balance (PF)')
                        ->first();

                    if ($pfLedger) {
                        $pfLedger->current_balance += $opening;
                        $pfLedger->save();
                    }
                }

            }
        }

        DB::commit();

        return response()->json([
            'message' => 'Status updated, ledger & PF balance synced successfully',
        ], 200);

    } catch (\Exception $e) {
        DB::rollBack();
        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}


public function statusUpdate001(Request $request, $id)
{
    DB::beginTransaction();

    try {
        $request->validate([
            'status' => 'required|string|in:active,inactive,pending,blocked',
        ]);

        /** @var \App\Models\Dealer $dealer */
        $dealer = Dealer::lockForUpdate()->find($id);

        if (!$dealer) {
            return response()->json([
                'message' => 'Partner not found.'
            ], 404);
        }

        $oldStatus = $dealer->status;
        $newStatus = $request->status;

        // ----------------------------
        // Dealer Group wise ledger config
        // ----------------------------
        $groupConfig = [
            'Supplier' => [
                'partyType'    => 'V',
                'classId'      => 5,
                'groupId'      => 1,
                'subGroupName' => 'Payable Account',
                'headId'       => 2,
                'balanceType'  => 'Credit',
                'pfApplicable' => false,
            ],
            'Transporter' => [
                'partyType'    => 'V',
                'classId'      => 5,
                'groupId'      => 1,
                'subGroupName' => 'Payable Account',
                'headId'       => 2,
                'balanceType'  => 'Credit',
                'pfApplicable' => false,
            ],
            'Customer' => [
                'partyType'    => 'D',
                'classId'      => 2,
                'groupId'      => 2,
                'subGroupName' => 'Receivable Account',
                'headId'       => 1,
                'balanceType'  => 'Debit',
                'pfApplicable' => true,
            ],
            'Partner' => [
                'partyType'    => 'D',
                'classId'      => 2,
                'groupId'      => 2,
                'subGroupName' => 'Receivable Account',
                'headId'       => 1,
                'balanceType'  => 'Debit',
                'pfApplicable' => true,
            ],
        ];

        if ($newStatus === 'active' && !isset($groupConfig[$dealer->dealerGroup])) {
            return response()->json([
                'message' => 'Unsupported dealer group: ' . $dealer->dealerGroup,
            ], 422);
        }

        // ----------------------------
        // Update dealer status
        // ----------------------------
        $dealer->status = $newStatus;
        $dealer->appBy  = auth()->id();
        $dealer->save();

        // ----------------------------
        // Only when ACTIVE
        // ----------------------------
        if ($newStatus === 'active') {

            $cfg     = $groupConfig[$dealer->dealerGroup];
            $opening = (float) ($dealer->openingBalance ?? 0);

            // existing D/V ledger(s)
            $existingLedgers = AccountLedgerName::where('partyId', $dealer->id)
                ->whereIn('partyType', ['D', 'V'])
                ->lockForUpdate()
                ->get();

            $desiredLedger = $existingLedgers->firstWhere('partyType', $cfg['partyType']);
            $oppositeType  = $cfg['partyType'] === 'D' ? 'V' : 'D';
            $otherLedger   = $existingLedgers->firstWhere('partyType', $oppositeType);

            $ledgerCreated = false;


            if (!$desiredLedger && $otherLedger) {
                $otherLedger->partyType = $cfg['partyType'];
                $otherLedger->save();
                $desiredLedger = $otherLedger;
            }

            if (!$desiredLedger) {
                $this->dealerAccountLedger->addAccountLedger(
                    $dealer->tradeName,
                    $dealer->dealerCode,
                    $cfg['classId'],
                    $cfg['groupId'],
                    $cfg['subGroupName'],
                    null,
                    $cfg['headId'],
                    $cfg['balanceType'],
                    $opening,
                    0,
                    true,
                    true,
                    $dealer->id,
                    $cfg['partyType']
                );

                $ledgerCreated = true;

                $desiredLedger = AccountLedgerName::where('partyId', $dealer->id)
                    ->where('partyType', $cfg['partyType'])
                    ->latest('id')
                    ->first();
            }

            if ($desiredLedger) {
                $needSave = false;

                if ($desiredLedger->partyType !== $cfg['partyType']) {
                    $desiredLedger->partyType = $cfg['partyType'];
                    $needSave = true;
                }

                if (isset($desiredLedger->name) && $desiredLedger->name !== $dealer->tradeName) {
                    $desiredLedger->name = $dealer->tradeName;
                    $needSave = true;
                }

                if ($needSave) {
                    $desiredLedger->save();
                }
            }

            // ----------------------------
            // PF Opening Balance
            // only D group(Customer/Partner)
            // and only when ledger newly created
            // ----------------------------
            if ($cfg['pfApplicable'] && $ledgerCreated && $opening > 0) {
                $pfLedger = AccountLedgerName::lockForUpdate()
                    ->where('id', 287)
                    ->where('name', 'Opening Balance (PF)')
                    ->first();

                if ($pfLedger) {
                    $pfLedger->current_balance = (float) $pfLedger->current_balance + $opening;
                    $pfLedger->save();
                }
            }
        }

        DB::commit();

        $this->cacheService->clearAllCache();

        return response()->json([
            'message' => 'Status updated successfully. Dealer group wise ledger synced.',
        ], 200);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

public function statusUpdate(Request $request, $id)
{
    DB::beginTransaction();

    try {
        $request->validate([
            'status' => 'required|string|in:active,inactive,pending,blocked',
        ]);

        /** @var \App\Models\Dealer $dealer */
        $dealer = Dealer::lockForUpdate()->find($id);

        if (!$dealer) {
            return response()->json([
                'message' => 'Partner not found.'
            ], 404);
        }

        $newStatus = $request->status;

        // Dealer Group wise ledger config
        $groupConfig = [
            'Supplier' => [
                'partyType'    => 'V',
                'classId'      => 5,
                'groupId'      => 1,
                'subGroupName' => 'Payable Account',
                'headId'       => 2,
                'balanceType'  => 'Credit',
                'pfApplicable' => false,
            ],
            'Transporter' => [
                'partyType'    => 'V',
                'classId'      => 5,
                'groupId'      => 1,
                'subGroupName' => 'Payable Account',
                'headId'       => 2,
                'balanceType'  => 'Credit',
                'pfApplicable' => false,
            ],
            'Service' => [
                'partyType'    => 'V',
                'classId'      => 5,
                'groupId'      => 1,
                'subGroupName' => 'Payable Account',
                'headId'       => 2,
                'balanceType'  => 'Credit',
                'pfApplicable' => false,
            ],
            'Customer' => [
                'partyType'    => 'D',
                'classId'      => 2,
                'groupId'      => 2,
                'subGroupName' => 'Receivable Account',
                'headId'       => 1,
                'balanceType'  => 'Debit',
                'pfApplicable' => true,
            ],
            'Partner' => [
                'partyType'    => 'D',
                'classId'      => 2,
                'groupId'      => 2,
                'subGroupName' => 'Receivable Account',
                'headId'       => 1,
                'balanceType'  => 'Debit',
                'pfApplicable' => true,
            ],
        ];

        if ($newStatus === 'active' && !isset($groupConfig[$dealer->dealerGroup])) {
            return response()->json([
                'message' => 'Unsupported dealer group: ' . $dealer->dealerGroup,
            ], 422);
        }

        // Update dealer status
        $dealer->status = $newStatus;
        $dealer->appBy  = auth()->id();
        $dealer->save();

        // Only when ACTIVE
        if ($newStatus === 'active') {

            $cfg     = $groupConfig[$dealer->dealerGroup];
            $opening = (float) ($dealer->openingBalance ?? 0);

            // existing D/V ledger(s)
            $existingLedgers = AccountLedgerName::where('partyId', $dealer->id)
                ->whereIn('partyType', ['D', 'V'])
                ->lockForUpdate()
                ->get();

            $desiredLedger = $existingLedgers->firstWhere('partyType', $cfg['partyType']);
            $oppositeType  = $cfg['partyType'] === 'D' ? 'V' : 'D';
            $otherLedger   = $existingLedgers->firstWhere('partyType', $oppositeType);

            $ledgerCreated = false;


            if (!$desiredLedger && $otherLedger) {
                $otherLedger->partyType = $cfg['partyType'];
                $otherLedger->save();
                $desiredLedger = $otherLedger;
            }


            if (!$desiredLedger) {
                $this->dealerAccountLedger->addAccountLedger(
                    $dealer->tradeName,
                    $dealer->dealerCode,
                    $cfg['classId'],
                    $cfg['groupId'],
                    $cfg['subGroupName'],
                    null,
                    $cfg['headId'],
                    $cfg['balanceType'],
                    $opening,
                    0,
                    true,
                    true,
                    $dealer->id,
                    $cfg['partyType']
                );

                $ledgerCreated = true;

                $desiredLedger = AccountLedgerName::where('partyId', $dealer->id)
                    ->where('partyType', $cfg['partyType'])
                    ->latest('id')
                    ->first();
            }

            // ledger info sync
            if ($desiredLedger) {
                $needSave = false;

                if ($desiredLedger->partyType !== $cfg['partyType']) {
                    $desiredLedger->partyType = $cfg['partyType'];
                    $needSave = true;
                }

                if (isset($desiredLedger->name) && $desiredLedger->name !== $dealer->tradeName) {
                    $desiredLedger->name = $dealer->tradeName;
                    $needSave = true;
                }

                if ($needSave) {
                    $desiredLedger->save();
                }
            }

            if ($cfg['pfApplicable'] && $ledgerCreated && $opening > 0) {
                $pfLedger = AccountLedgerName::lockForUpdate()
                    ->where('id', 287)
                    ->where('name', 'Opening Balance (PF)')
                    ->first();

                if ($pfLedger) {
                    $pfLedger->current_balance = (float) $pfLedger->current_balance + $opening;
                    $pfLedger->save();
                }
            }
        }

        DB::commit();

        $this->cacheService->clearAllCache();

        return response()->json([
            'message' => 'Status updated successfully. Dealer group wise ledger synced.',
        ], 200);

    } catch (\Throwable $e) {
        DB::rollBack();

        return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
    }
}

  public function destroy($id)
  {
    $dealer = Dealer::find($id);
    if (!$dealer) {
      return response()->json(['message' => 'Dealer not found'], 404);
    }
    $dealer->delete();
    return response()->json([
      'message' => 'Dealer deleted successfully',
    ], 200);
  }

  //   public function getDealList()
  // {
  //   $dealList = Dealer::where('status', 'active')
  //     ->select('id','tradeName','dealerCode','contactPerson','phone','zoneId')
  //     ->get();
  //   return response()->json([
  //     'data' => $dealList
  //   ], 200);
  // }
  public function getDealList()
  {
    $dealList = Dealer::where('status', 'active')
      ->with('zone:id,zoneName')
      ->select('id', 'tradeName', 'dealerCode', 'contactPerson', 'phone','address','zoneId')
      ->get();

    $dealList->transform(function ($dealer) {
      $dealer->zoneName = $dealer->zone->zoneName ?? null;
      unset($dealer->zoneId);
      return $dealer;
    });

    return response()->json([
      'data' => $dealList
    ], 200);
  }

  public function getDealerBalance($id)
  {
    $dealer = Dealer::find($id);
    if (!$dealer) {
      return response()->json(['message' => 'Dealer not found'], 404);
    }
    $balance = AccountLedgerName::where(['partyId' => $id, 'partyType' => 'D'])->value('current_balance');
    return response()->json([
      'balance' => $balance,
    ], 200);
  }

//
public function getDealerFeedChicksBalance($id)
{
    $dealer = Dealer::find($id);

    if (!$dealer) {
        return response()->json(['message' => 'Dealer not found'], 404);
    }

    $ledger = AccountLedgerName::where([
        'partyId' => $id,
        'partyType' => 'D',
    ])->select('current_balance', 'chicksCurrentBalance')->first();

    return response()->json([
        'current_balance' => $ledger->current_balance ?? 0,          // Feed Balance
        'chicksCurrentBalance' => $ledger->chicksCurrentBalance ?? 0 // Chicks Balance
    ], 200);
}


  // Only Service group
  public function getServiceDealList()
{
    $svDealList = Dealer::where('status', 'active')
        ->where('dealerGroup', 'Service')
        ->with('zone:id,zoneName')
        ->select('id', 'tradeName', 'dealerCode', 'contactPerson', 'phone', 'address', 'zoneId')
        ->get();

    $svDealList->transform(function ($dealer) {
        $dealer->zoneName = $dealer->zone->zoneName ?? null;
        unset($dealer->zoneId);
        return $dealer;
    });

    return response()->json([
        'data' => $svDealList
    ], 200);
}

//Supplier with Transporter group
public function getSupplierTransporterDealList()
{
    $stDealList = Dealer::where('status', 'active')
        ->whereIn('dealerGroup', ['Supplier','Transporter'])
        ->with('zone:id,zoneName')
        ->select('id', 'tradeName', 'dealerCode', 'contactPerson', 'phone', 'address', 'zoneId')
        ->get();

    $stDealList->transform(function ($dealer) {
        $dealer->zoneName = $dealer->zone->zoneName ?? null;
        unset($dealer->zoneId);
        return $dealer;
    });

    return response()->json([
        'data' => $stDealList
    ], 200);
}

//Customer with Partner group
public function getCustomerPartnerDealList()
{
    $cpDealList = Dealer::where('status', 'active')
        ->whereIn('dealerGroup', ['Customer','Partner'])
        ->with('zone:id,zoneName')
        ->select('id', 'tradeName', 'dealerCode', 'contactPerson', 'phone', 'address', 'zoneId')
        ->get();

    $cpDealList->transform(function ($dealer) {
        $dealer->zoneName = $dealer->zone->zoneName ?? null;
        unset($dealer->zoneId);
        return $dealer;
    });

    return response()->json([
        'data' => $cpDealList
    ], 200);
}


}