import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import defaultVector from "@/assets/images/avatar/no-image.svg";
import ProductService from "@/services/ProductService";
import dayjs from "dayjs";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";

const ProductImage = ({ imageUrl }) => {
  const handleError = (e) => (e.target.src = defaultVector);

  return (
    <img
      src={imageUrl}
      onError={handleError}
      className="h-32 w-32 rounded-2xl border border-slate-700/40 object-cover shadow-xl"
    />
  );
};

export default function ProductDetail() {
  const { id } = useParams();
  const [details, setDetails] = useState(null);
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  async function load() {
    const data = await new ProductService().getOne(id);
    setDetails(data);
  }

  useEffect(() => {
    load();
  }, []);

  // --------------------------------------Auto Sidebar Collapsed--------------------------------------------
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    setIsDarkMode(
      window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches,
    );
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, [dispatch]);

  if (!details)
    return <div className="py-10 text-center text-slate-400">Loading...</div>;

  return (
    <div className="mx-auto max-w-6xl p-6">
      {/* Back Button */}
      <div className="mb-6 flex justify-between">
        <h1 className="text-2xl font-bold text-white">Product Details</h1>

        <Link to="/products-index">
          <Button
            // text="Back"
            icon="heroicons:arrow-left"
            className="btn-sm bg-primary-600"
          />
        </Link>
      </div>

      {/* HERO SECTION */}
      <div className="flex items-start gap-8 rounded-2xl border border-slate-700/40 bg-slate-900/70 p-8 shadow-xl backdrop-blur-xl">
        {/* Left: Image */}
        <ProductImage imageUrl={details?.image} />

        {/* Right */}
        <div className="flex-1">
          <h2 className="mb-2 text-xl font-semibold text-white">
            {details?.productName}
          </h2>

          <p className="mb-4 text-slate-400">
            {details?.shortName || "No short name available"}
          </p>
          <p className="mb-4 text-slate-400">
            {details?.oldProductName || "No short name available"}
          </p>

          <div className="mt-4 flex flex-wrap gap-4">
            <Meta label="Brand" value={details?.brand?.name} />
            <Meta label="Category" value={details?.category?.name} />
            <Meta label="Type" value={details?.productType} />
            <Meta label="Base Price" value={details?.basePrice} />
          </div>
        </div>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Column 1 */}
        <Section title="Category & Unit Details">
          <Row label="Company" value={details?.company?.nameEn} />
          <Row label="Category" value={details?.category?.name} />
          <Row
            label="Sub Category"
            value={details?.subCategory?.subCategoryName}
          />
          <Row
            label="Child Category"
            value={details?.childCategory?.childCategoryName}
          />
          <Row label="Unit" value={details?.unit?.name} />
          <Row label="Asset Type" value={details?.assetType} />
          <Row label="Usage Type" value={details?.usage_type} />
          <Row label="Depreciation Grade" value={details?.depreciationGrade} />
        </Section>

        {/* Column 2 */}
        <Section title="Stock & Identification">
          <Row label="Size / Weight" value={details?.sizeOrWeight} />
          <Row label="Batch No" value={details?.batchNo ? "Yes" : "No"} />
          <Row label="Minimum Stock" value={details?.minStock} />
          <Row label="Old Product ID" value={details?.oldProductId} />
          <Row label="Serial Number" value={details?.sn ? "Yes" : "No"} />
          <Row label="QR Code" value={details?.qrCode ? "Yes" : "No"} />
          <Row label="Is SaleAble" value={details?.isSaleAble ? "Yes" : "No"} />
          <Row
            label="Is ConsumAble"
            value={details?.is_consumable ? "Yes" : "No"}
          />
        </Section>

        {/* Column 3 */}
        <Section title="Pricing & Warranty">
          <Row label="Base Price" value={details?.basePrice} />
          <Row label="Product Form" value={details?.productForm} />
          <Row label="Warranty" value={details?.warranty} />
        </Section>

        {/* Column 4 */}
        <Section title="System Information">
          <Row label="Created By" value={details?.crBy} />
          <Row label="Approved By" value={details?.appBy} />
          <Row label="Status" value={details?.status} />
        </Section>
      </div>

      {/* Description Section */}
      <Section title="Description" className="mt-8">
        <p className="text-sm leading-relaxed text-slate-300">
          {details?.description || "No description provided."}
        </p>
      </Section>
    </div>
  );
}

/* ================================
      Reusable Components
=================================*/

const Section = ({ title, children, className }) => (
  <div
    className={`rounded-2xl border border-slate-700/40 bg-slate-900/70 p-6 shadow-xl backdrop-blur-xl ${className}`}
  >
    <h3 className="mb-4 text-xl font-semibold text-white">{title}</h3>
    <div className="space-y-3">{children}</div>
  </div>
);

const Row = ({ label, value }) => (
  <div className="flex justify-between border-b border-slate-700/40 pb-2">
    <span className="text-slate-400">{label}</span>
    <span className="font-medium text-slate-200">{value || "-"}</span>
  </div>
);

const Meta = ({ label, value }) => (
  <div className="rounded-full border border-slate-700/50 bg-slate-800 px-4 py-1 text-sm text-slate-300">
    <span className="font-semibold">{label}: </span>
    {value || "-"}
  </div>
);
