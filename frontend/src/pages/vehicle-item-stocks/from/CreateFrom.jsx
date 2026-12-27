import Card from "@/pages/Trips/Card";
import {
  LabelField,
  SelectField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField";
import { workshop } from "@/data/selectDemoData.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useEffect } from "react";

export default function CreateFrom({ fromData, setFromData }) {
  const { dealersData, sectorData, companiesData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (dealersData.length === 0) fetchData("dealers");
    if (sectorData.length === 0) fetchData("sectors");
    if (companiesData.length === 0) fetchData("companies");
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFromData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  return (
    <Card>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        <div>
          <LabelField htmlFor="workshop_name">Workshop Name</LabelField>
          <InputField
            type="name"
            name="workshop_name"
            value={fromData?.workshop_name}
            onChange={handleChange}
            placeholder="Workshop name..."
          />
        </div>

        {/* workshop_type */}
        <div>
          <LabelField htmlFor="workshop_type">Workshop Type</LabelField>
          <SelectField
            name="workshop_type"
            value={fromData?.workshop_type}
            placeholder="Select type..."
            onChange={handleChange}
            options={workshop}
          />
        </div>

        {/* company_id */}
        <div>
          <LabelField htmlFor="company_id">Company</LabelField>
          <SelectField
            name="company_id"
            value={fromData?.company_id}
            placeholder="Select type..."
            onChange={handleChange}
            options={companiesData}
          />
        </div>

        {/* sector_id */}
        <div>
          <LabelField htmlFor="sector_id">Sector</LabelField>
          <SelectField
            name="sector_id"
            value={fromData?.sector_id}
            placeholder="Select type..."
            onChange={handleChange}
            options={sectorData}
          />
        </div>

        {/* partner_id */}
        <div>
          <LabelField htmlFor="partner_id">Dealer</LabelField>
          <SelectField
            name="partner_id"
            value={fromData?.partner_id}
            placeholder="Select type..."
            onChange={handleChange}
            options={dealersData}
          />
        </div>

        <div>
          <LabelField htmlFor="estimated_cost">Estimated Cost</LabelField>
          <InputField
            type="number"
            placeholder="Enter estimated cost..."
            name="estimated_cost"
            value={fromData?.estimated_cost}
            onChange={handleChange}
          />
        </div>

        {/* address */}
        <div>
          <LabelField htmlFor="address">Address</LabelField>
          <InputField
            type="text"
            placeholder="Enter Address..."
            name="address"
            value={fromData?.address}
            onChange={handleChange}
          />
        </div>

        {/* division_name */}
        <div>
          <LabelField htmlFor="division_name">Division Name</LabelField>
          <InputField
            type="text"
            placeholder="Enter Division Name..."
            name="division_name"
            value={fromData?.division_name}
            onChange={handleChange}
          />
        </div>

        {/* district_name */}
        <div>
          <LabelField htmlFor="district_name">District Name</LabelField>
          <InputField
            type="text"
            placeholder="Enter District Name..."
            name="district_name"
            value={fromData?.district_name}
            onChange={handleChange}
          />
        </div>

        {/* thana_name */}
        <div>
          <LabelField htmlFor="thana_name">Thana Name</LabelField>
          <InputField
            type="text"
            placeholder="Enter Thana Name..."
            name="thana_name"
            value={fromData?.thana_name}
            onChange={handleChange}
          />
        </div>

        {/* contact_person */}
        <div>
          <LabelField htmlFor="contact_person">Contact Person</LabelField>
          <InputField
            type="text"
            placeholder="Enter Person..."
            name="contact_person"
            value={fromData?.contact_person}
            onChange={handleChange}
          />
        </div>

        {/* contact_phone */}
        <div>
          <LabelField htmlFor="contact_phone">Contact Phone</LabelField>
          <InputField
            type="text"
            placeholder="Enter Phone..."
            name="contact_phone"
            value={fromData?.contact_phone}
            onChange={handleChange}
          />
        </div>

        {/* contact_email */}
        <div>
          <LabelField htmlFor="contact_email">Contact Email</LabelField>
          <InputField
            type="email"
            placeholder="Enter Email..."
            name="contact_email"
            value={fromData?.contact_email}
            onChange={handleChange}
          />
        </div>

        {/* latitude */}
        <div>
          <LabelField htmlFor="latitude">Latitude</LabelField>
          <InputField
            type="number"
            placeholder="Enter Latitude..."
            name="latitude"
            value={fromData?.latitude}
            onChange={handleChange}
          />
        </div>

        {/* Longitude */}
        <div>
          <LabelField htmlFor="longitude">Longitude</LabelField>
          <InputField
            type="number"
            placeholder="Enter Longitude..."
            name="longitude"
            value={fromData?.longitude}
            onChange={handleChange}
          />
        </div>

        {/* Longitude */}
        <div>
          <LabelField htmlFor="note">Notes</LabelField>
          <TextareaField
            type="text"
            placeholder="Enter approval note..."
            name="note"
            value={fromData?.note}
            onChange={handleChange}
          />
        </div>
      </div>
    </Card>
  );
}
