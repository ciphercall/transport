import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Icon from "@/components/ui/Icon";
import Card from "@/components/ui/Card";
import BasicArea from "../chart/appex-chart/BasicArea";
import Button from "../../components/ui/Button";
import dayjs from "dayjs";
// import images
import ProfileImage from "@/assets/images/users/user-1.jpg";
import Loading from "@/components/Loading";
import FeedReceiveService from "@/services/FeedReceiveService";

import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";

const FeedReceiveDetails = () => {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "feedReceivePage",
  });
  const params = useParams();
  const { id } = params;
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  const KeyValuePair = ({ name, value }) => (
    <div className="flex justify-between">
      <span className="w-1/2 font-medium">{name}:</span>
      <span className="w-1/2 text-left">{value}</span>
    </div>
  );

  const [loading, setLoading] = useState(false);

  function print() {
    window.print();
  }
  const [details, setDetails] = useState(null);

  async function getOne(id) {
    setLoading(true);
    try {
      const data = await new FeedReceiveService().getOne(id);
      setDetails(data);
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  }

  useEffect(() => {
    getOne(id);
  }, [id]);

  // Runs once, to get data
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    // Detect dark mode based on a CSS class or theme setting
    setIsDarkMode(
      window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches,
    );
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, [dispatch]);

  if (loading) return <Loading />;
  // const fdrDetails = ` ${details?.feedTransfers?.trId} `;
  const fdrDetails = ` ${details?.oldTransferId} `;
  // const labDetails = ` ${details?.labInfo?.labourName}-${details?.labInfo?.name} `;

  // Calculate total quantity
  const totalQty = details?.details?.reduce((sum, item) => {
    return sum + (parseFloat(item.rQty) || 0); // Or use item.rBagQty if you want bag count
  }, 0);

  const totalBag = details?.details?.reduce((sum, item) => {
    return sum + (parseFloat(item.rBagQty) || 0);
  }, 0);

  return (
    <>
      <div className="my-2 flex justify-end gap-4">
        <Link to={`/_print/transport-receive-d-print/${details?.id}`}>
          <Button
            text={t("print_details")}
            icon={"heroicons:printer"}
            className="btn-sm bg-success-600"
            textColor="text-black"
          />
        </Link>
        <Link to="/transport-receives">
          <Button
            text={t("go_back")}
            icon="heroicons:arrow-left"
            className="btn-sm bg-primary-500"
          />
        </Link>
      </div>
      <br />
      <div className="rounded-lg border border-gray-300 p-6">
        <div className="mb-4 border-b-2 pb-4">
          <h2 className="mb-2 text-xl font-bold">{t("details")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1">
            <div className="">
              <p>
                {t("transport_transfer")}: {fdrDetails}
              </p>
              {/* <p>UnLoadBy: {labDetails}</p> */}
            </div>
          </div>
          <br />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2">
            <div className="space-y-2">
              <KeyValuePair value={details?.recId} name={t("receive_id")} />
              <KeyValuePair
                value={details?.recStore?.name}
                name={t("receive_store")}
              />
              {/* <KeyValuePair value={details?.recHead} name="Receive Head" /> */}

              <KeyValuePair
                value={
                  dayjs(details?.date).isValid()
                    ? new Date(details.date).toLocaleDateString(
                        i18n.language === "bn" ? "bn-BD" : "en-GB",
                        { year: "numeric", month: "long", day: "numeric" },
                      )
                    : "-"
                }
                name={t("receive_date")}
              />
            </div>
            <div className="space-y-2">
              <KeyValuePair value={details?.chalanNo} name={t("challan_no")} />
              <KeyValuePair
                value={details?.transferFrom?.name}
                name={t("transfer_from")}
              />
              <KeyValuePair value={details?.remarks} name={t("remarks")} />
            </div>
          </div>
        </div>
        {/* Details Section */}
        <div className="w-full overflow-x-auto">
          <table className="w-full table-auto border-collapse border border-gray-300">
            <thead>
              <tr className="bg-secondary-500 text-sm text-white">
                <th className="border border-gray-300 p-2">{t("product")}</th>
                <th className="border border-gray-300 p-2">
                  {t("old_product_id")}
                </th>
                <th className="border border-gray-300 p-2">
                  {t("transfer_quantity")}
                </th>
                <th className="border border-gray-300 p-2">
                  {t("receive_quantity")}
                </th>
                <th className="border border-gray-300 p-2">
                  {t("deviation_quantity")}
                </th>
                <th className="border border-gray-300 p-2">{t("unit_cost")}</th>
                <th className="border border-gray-300 p-2">{t("batch_no")}</th>
                <th className="border border-gray-300 p-2">{t("serial_no")}</th>
                <th className="border border-gray-300 p-2">{t("note")}</th>
              </tr>
            </thead>
            <tbody>
              {details?.details?.map((item, index) => (
                <tr
                  key={index}
                  className={"bg-black text-black text-center text-sm"}
                >
                  <td className="border border-gray-300 p-2">
                    {item?.product?.productName || t("not_available")}
                  </td>
                  <td className="border border-gray-300 p-2">
                    {item?.oldProductId || t("not_available")}
                  </td>
                  <td className="border border-gray-300 p-2">
                    {item?.trQty}
                    {/* {`${item.bagQty} Bag (${item.trQty} Kg)`} */}
                  </td>
                  <td className="border border-gray-300 p-2">
                    {item?.rQty}
                    {/* {`${item.rBagQty} Bag (${item.rQty} Kg)`} */}
                  </td>
                  <td className="border border-gray-300 p-2">
                    {item?.deviationQty}
                    {/* {`${item.dBagQty} Bag (${item.deviationQty} Kg)`} */}
                  </td>
                  <td className="border border-gray-300 p-2">
                    {item?.unitCost}
                  </td>
                  <td className="border border-gray-300 p-2">
                    {item?.batchNo}
                  </td>
                  <td className="border border-gray-300 p-2">{item?.sn}</td>

                  <td className="border border-gray-300 p-2">{item?.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="items-center justify-end px-6 py-6 md:flex">
          <div className="mt-4 text-right">
            <div className="flex justify-between">
              <p className="font-semibold">
                {/* Total: {totalBag} Bag ({totalQty} Kg) */}
                {t("total")}: {totalQty}
              </p>
            </div>
            {/* <div className='flex justify-between'>
              <p className='font-semibold'>Remarks: {details?.remarks}</p>
            </div> */}
            <div className="flex justify-between">
              <p className="font-semibold">
                {t("status")}:{" "}
                {["approved", "declined", "pending"].includes(details?.status)
                  ? t(details.status)
                  : details?.status}
              </p>
            </div>
            <div className="flex justify-between">
              <p className="font-semibold">
                {t("created_by")}: {details?.crBy}
              </p>
            </div>
            <div className="flex justify-between">
              <p className="font-semibold">
                {t("approved_by")}: {details?.appBy}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FeedReceiveDetails;
