import React, { useState, useEffect } from "react";
import { TrashIcon } from "@heroicons/react/16/solid";
import DistributionItem from "@/components/others/DistributionItem.jsx";
import { ProductSalesData } from "@/assets/Data.jsx";
import Modal from "@/components/ui/Modal.jsx";
import SalesCheckOut from "@/components/chicksSalesComponents/SalesCheckOut.jsx";

const headName = [
  "Batch no",
  "Product Name",
  "Stock",
  "Tr Price",
  "S Price",
  "Qty",
  "Total",
  "Action",
];

export default function ProductSales({
  addProducts,
  setAddProducts,
  selectedDealer,
  dealers,
  handleCheckOutSubmit,
  checkOutValidationErrors,
  setCheckOutValidationErrors,
  checkoutData,
  setCheckoutData,
  routes,
  deliveryData,
  setDeliveryData,
  subDeliveries,
  setSubDeliveries,
  singleDelivery,
  setSingleDelivery,
  multipleDelivery,
  setMultipleDelivery,
  deliveryValidationErrors,
  setDeliveryValidationErrors,
  allEdit,
  resetForm,
  checkoutLoading,
  remainingProducts,
}) {
  const [validQty, setValidQty] = useState(false);

  const validateQuantities = (products) => {
    if (products.length === 0) {
      setValidQty(false);
      return;
    }

    const allValid = products.every(
      (product) =>
        typeof product.quantity === "number" &&
        product.quantity > 0 &&
        product.quantity <= product.closing,
    );

    setValidQty(allValid);
  };

  const handlePriceChange = (productId, batchNo, field, value) => {
    setAddProducts((prev) => {
      const updated = prev.map((product) =>
        product.productId === productId && product.batchNo === batchNo
          ? {
              ...product,
              [field]: field === "quantity" ? Number(value) : value,
            }
          : product,
      );
      validateQuantities(updated);
      return updated;
    });
  };

  const handleRemoveProduct = (productToRemove) => {
    setAddProducts((prev) => {
      const updated = prev.filter(
        (product) =>
          product.productId !== productToRemove.productId ||
          product.batchNo !== productToRemove.batchNo,
      );
      validateQuantities(updated);
      return updated;
    });
  };

  // if addProducts is empty, set subDeliveries to an empty array
  useEffect(() => {
    if (!allEdit) return;
    if (addProducts.length === 0) {
      setSubDeliveries([]);
    }
  }, [addProducts, allEdit]);

  return (
    <div className="bg-accent rounded-md p-4 shadow">
      <h1 className="mb-4 text-center text-lg font-bold">Products in Sale</h1>

      {/* Products Table */}
      <div className="scrollbar-thin max-h-52 overflow-y-auto">
        <table className="w-full table-auto">
          <thead className="bg-accent sticky top-0">
            <tr className="bg-gray-200 dark:bg-gray-600">
              {headName.map((head, index) => (
                <th key={index} className="p-2 text-left text-sm font-semibold">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-300 dark:divide-gray-600">
            {addProducts.length > 0 ? (
              addProducts.map((product, index) => (
                <tr
                  key={`${product.productId}-${product.batchNo}`}
                  className={
                    index % 2 === 0
                      ? "bg-white dark:bg-neutral-700/80"
                      : "bg-gray-50 dark:bg-neutral-700/70"
                  }
                >
                  <td className="p-2 text-xs">
                    {product.batchNo} - {product.productId}
                  </td>
                  <td className="p-2 text-xs">{product.productname}</td>
                  <td className="p-2 text-xs">{product.closing}</td>
                  <td className="p-2 text-xs">
                    <input
                      className="w-16 rounded border border-gray-400 bg-transparent py-1 pl-2 text-xs dark:text-white"
                      type="number"
                      value={product.trPrice || ""}
                      onChange={(e) =>
                        handlePriceChange(
                          product.productId,
                          product.batchNo,
                          "trPrice",
                          parseFloat(e.target.value) || 0,
                        )
                      }
                    />
                  </td>
                  <td className="p-2 text-xs">
                    <input
                      className="w-16 rounded border border-gray-400 bg-transparent py-1 pl-2 text-xs dark:text-white"
                      type="number"
                      value={product.sPrice || ""}
                      onChange={(e) =>
                        handlePriceChange(
                          product.productId,
                          product.batchNo,
                          "sPrice",
                          parseFloat(e.target.value) || 0,
                        )
                      }
                    />
                  </td>
                  <td className="p-2 text-xs">
                    <input
                      className="w-16 rounded border border-gray-400 bg-transparent py-1 pl-2 text-xs dark:text-white"
                      type="number"
                      max={product.closing}
                      value={product.quantity || ""}
                      onChange={(e) => {
                        const raw = parseInt(e.target.value);
                        const newValue =
                          isNaN(raw) || raw < 0
                            ? 0
                            : raw > product.closing
                              ? product.closing
                              : raw;

                        handlePriceChange(
                          product.productId,
                          product.batchNo,
                          "quantity",
                          newValue,
                        );
                      }}
                    />
                  </td>
                  <td className="p-2 text-xs">
                    {((product.sPrice || 0) * (product.quantity || 0)).toFixed(
                      2,
                    )}
                  </td>
                  <td className="p-2 pl-6 text-xs">
                    <TrashIcon
                      onClick={() => handleRemoveProduct(product)}
                      className="h-5 w-5 cursor-pointer text-gray-500 hover:text-red-500/80"
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={9}
                  className="py-4 text-center text-sm text-gray-500"
                >
                  No products added
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <SalesCheckOut
        singleDelivery={singleDelivery}
        setSingleDelivery={setSingleDelivery}
        multipleDelivery={multipleDelivery}
        setMultipleDelivery={setMultipleDelivery}
        dealers={dealers}
        selectedDealer={selectedDealer}
        handleCheckOutSubmit={handleCheckOutSubmit}
        checkoutData={checkoutData}
        setCheckoutData={setCheckoutData}
        validationErrors={checkOutValidationErrors}
        setValidationErrors={setCheckOutValidationErrors}
        addProducts={addProducts}
        routes={routes}
        deliveryData={deliveryData}
        setDeliveryData={setDeliveryData}
        validQty={validQty}
        deliveryValidationErrors={deliveryValidationErrors}
        setDeliveryValidationErrors={setDeliveryValidationErrors}
        allEdit={allEdit}
        resetForm={resetForm}
        checkoutLoading={checkoutLoading}
      />

      <Modal
        centered={false}
        activeModal={multipleDelivery}
        disableBackdrop={false}
        onClose={() => setMultipleDelivery(false)}
        className="rounded-xl md:max-w-3xl"
        labelClass="hidden"
      >
        <DistributionItem
          onClose={() => setMultipleDelivery(false)}
          item={deliveryData} // ✅ object with sector name, etc.
          addProducts={addProducts} // ✅ array of products
          routes={routes}
          subDeliveries={subDeliveries}
          setSubDeliveries={setSubDeliveries}
          allEdit={allEdit}
          distributionTable={true}
          header={true}
          remainingProducts={remainingProducts}
        />
      </Modal>
    </div>
  );
}
