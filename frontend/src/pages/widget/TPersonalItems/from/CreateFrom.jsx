import Card from "@/pages/Trips/Card";
import {
  LabelField,
  SelectField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField";
import RequestedParts from "../RequestedParts";
import { issueTypes } from "@/data/selectDemoData.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useEffect } from "react";

export default function CreateFrom({ fromData, setFromData }) {
  const { employeesData, vehiclesData, workshopsData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (employeesData.length === 0) fetchData("employees");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (workshopsData.length === 0) fetchData("workshops");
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
          <LabelField htmlFor="request_date">Request Date</LabelField>
          <InputField
            type="date"
            name="request_date"
            value={fromData?.request_date}
            onChange={handleChange}
          />
        </div>

        {/* issue Type */}
        <div>
          <LabelField htmlFor="issue_type">Issue Types</LabelField>
          <SelectField
            name="issue_type"
            value={fromData?.issue_type}
            placeholder="Select type..."
            onChange={handleChange}
            options={issueTypes}
          />
        </div>

        {/* vehicle_id */}
        <div>
          <LabelField htmlFor="vehicle_id">Vehicle</LabelField>
          <SelectField
            name="vehicle_id"
            value={fromData?.vehicle_id}
            placeholder="Select type..."
            onChange={handleChange}
            options={vehiclesData}
          />
        </div>

        {/* driver_id */}
        <div>
          <LabelField htmlFor="driver_id">Driver</LabelField>
          <SelectField
            name="driver_id"
            value={fromData?.driver_id}
            placeholder="Select driver..."
            onChange={handleChange}
            options={employeesData}
          />
        </div>

        {/* workshop_id */}
        <div>
          <LabelField htmlFor="workshop_id">Workshop</LabelField>
          <SelectField
            name="workshop_id"
            value={fromData?.workshop_id}
            placeholder="Select worshop..."
            onChange={handleChange}
            options={workshopsData}
          />
        </div>

        <div>
          <LabelField htmlFor="priority">Priority</LabelField>
          <SelectField
            name="priority"
            options={[
              { label: "Low", value: "low" },
              { label: "Medium", value: "medium" },
              { label: "High", value: "high" },
            ]}
            value={fromData?.priority}
            onChange={handleChange}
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

        <div>
          <LabelField htmlFor="approval_note">Approval Note</LabelField>
          <InputField
            type="text"
            placeholder="Enter approval note..."
            name="approval_note"
            value={fromData?.approval_note}
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField htmlFor="description">Description</LabelField>
          <TextareaField
            name="description"
            placeholder="Enter maintenance request details..."
            value={fromData?.description}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Requested Parts */}
      <RequestedParts fromData={fromData} setFromData={setFromData} />
    </Card>
  );
}
