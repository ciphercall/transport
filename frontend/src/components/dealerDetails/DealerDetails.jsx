import React, { useEffect, useState } from "react";
import { FaRegAddressCard, FaRegUserCircle } from "react-icons/fa";
import { IoCheckmarkDoneCircleOutline } from "react-icons/io5";
import { LiaMoneyCheckAltSolid } from "react-icons/lia";
import { PiMapPinAreaBold } from "react-icons/pi";
import { GrStatusGood } from "react-icons/gr";
import { MdOutlineHomeRepairService } from "react-icons/md";
import EmployeeService from "@/services/EmployeeService";
import { useTranslation } from "react-i18next";

const DealerInfoDetails = ({ details }) => {
  const { t } = useTranslation("translation", { keyPrefix: "dealerPage" });
  // console.log("detailsss", details);
  const [employeeName, setEmployeeName] = useState("N/A");
  useEffect(() => {
    const fetchEmployeeName = async () => {
      try {
        const employeeService = new EmployeeService();
        const employeeList = await employeeService.getSalesEmpList();

        // Create a map of employeeId to employeeName
        const employeeMap = employeeList.reduce((acc, emp) => {
          acc[emp.employeeId] = emp.employeeName;
          return acc;
        }, {});

        // Find employee name based on salesPerson (employeeId)
        const salesPersonName = employeeMap[details?.salesPerson] || "N/A";
        setEmployeeName(salesPersonName);
      } catch (error) {
        console.error("Failed to fetch employee data:", error);
      }
    };

    if (details?.salesPerson) {
      fetchEmployeeName();
    }
  }, [details?.salesPerson]);
  return (
    <div>
      <div className="mt-4 rounded-t-lg border-gray-500 shadow dark:border">
        <div className="h-12 w-full rounded-t-lg bg-gradient-to-r from-cyan-500 to-blue-500 py-4 dark:from-black-500 dark:to-black-500"></div>
        <div className="grid w-full grid-cols-3 gap-4 p-4 md:grid-cols-5">
          <div>
            <p>{t("tradeLicenseNo")}</p>
            <p className="mt-1 text-sm font-medium text-gray-500">
              {details?.tradeLicenseNo}
            </p>
          </div>
          <div>
            <p>{t("partnerCode")}</p>
            <p className="mt-1 text-sm font-medium text-gray-500">
              {details?.dealerCode}
            </p>
          </div>
          <div>
            <p>{t("contactPerson")}</p>
            <p className="mt-1 text-sm font-medium text-gray-500">
              {details?.contactPerson}
            </p>
          </div>
          <div>
            <p>{t("mobile")}</p>
            <p className="mt-1 text-sm font-medium text-gray-500">
              {details?.phone}
            </p>
          </div>
          <div>
            <p>{t("email")}</p>
            <p className="mt-1 text-sm font-medium text-gray-500">
              {details?.email}
            </p>
          </div>
        </div>
      </div>
      <div className="mt-4 border-gray-400 shadow dark:border">
        <div>
          <div className="w-full border-b border-gray-300 bg-slate-100 py-3 text-center text-lg font-semibold dark:bg-transparent">
            {t("partnerInfo")}
          </div>
          <div className="flex flex-col gap-6 p-4">
            <div className="grid grid-cols-2 gap-6 border-b border-gray-200 pb-4 md:grid-cols-5">
              <div className="flex items-start gap-2 border-r">
                <IoCheckmarkDoneCircleOutline size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">
                    {t("isDueAble")}
                  </p>{" "}
                  <p>{details?.isDueable ? t("yes") : t("no")}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <LiaMoneyCheckAltSolid size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">{t("dueLimit")}</p>{" "}
                  <p>{details?.dueLimit}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <PiMapPinAreaBold size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">{t("zone")}</p>{" "}
                  <p>{details?.zone?.zoneName}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <PiMapPinAreaBold size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">{t("division")}</p>{" "}
                  <p>{details?.division?.name}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <PiMapPinAreaBold size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">{t("district")}</p>{" "}
                  <p>{details?.district?.name}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6 border-b border-gray-200 pb-4 md:grid-cols-5">
              <div className="flex items-start gap-2 border-r">
                <PiMapPinAreaBold size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">{t("upazila")}</p>{" "}
                  <p>{details?.upazila?.name}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <FaRegUserCircle size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">
                    {t("referenceBy")}
                  </p>{" "}
                  <p>{details?.referenceBy}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <FaRegUserCircle size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">
                    {t("createdBy")}
                  </p>{" "}
                  <p>{details?.crBy}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <FaRegUserCircle size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">
                    {t("approvedBy")}
                  </p>{" "}
                  <p>N/A</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <GrStatusGood size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">{t("status")}</p>{" "}
                  <p>{details?.status}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6 border-b border-gray-200 pb-4 md:grid-cols-5">
              <div className="flex items-start gap-2 border-r">
                <LiaMoneyCheckAltSolid size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">
                    {t("tradeName")}
                  </p>{" "}
                  <p>
                    {details?.tradeName}{" "}
                    {details?.tradeNameBn && `(${details?.tradeNameBn})`}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <FaRegAddressCard size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">{t("address")}</p>{" "}
                  <p>
                    {details?.address}{" "}
                    {details?.addressBn && `(${details?.addressBn})`}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <FaRegAddressCard size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">
                    {t("shippingAddress")}
                  </p>{" "}
                  <p>{details?.shippingAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <FaRegUserCircle size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">{t("guarantor")}</p>{" "}
                  <p>{details?.guarantor}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <FaRegUserCircle size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">
                    {t("guarantorPerson")}
                  </p>{" "}
                  <p>{details?.guarantorPerson}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6 border-b border-gray-200 pb-4 md:grid-cols-5">
              <div className="flex items-start gap-2 border-r">
                <FaRegUserCircle size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">
                    {t("guarantorCheck")}
                  </p>{" "}
                  <p>
                    {details?.guarantorByCheck
                      ? details?.guarantorByCheck
                      : "N/A"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <MdOutlineHomeRepairService size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">
                    {t("partnerType")}
                  </p>{" "}
                  <p>{details?.dealerType}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <MdOutlineHomeRepairService size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">
                    {t("partnerGroup")}
                  </p>{" "}
                  <p>{details?.dealerGroup}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <MdOutlineHomeRepairService size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">
                    {t("openingBalance")}
                  </p>{" "}
                  <p>{details?.openingBalance}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 border-r">
                <MdOutlineHomeRepairService size={18} />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-gray-500">
                    {t("salesPerson")}
                  </p>{" "}
                  <p>{employeeName}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DealerInfoDetails;
