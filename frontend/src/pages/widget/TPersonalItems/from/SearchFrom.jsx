import Card from "@/components/transport/SearchCard.jsx";
import {
  LabelField,
  SelectField,
  DatePickerField,
} from "@/components/ui/FromField.jsx";
import { drivers, TripType, issueTypes } from "@/data/selectDemoData.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useEffect } from "react"; // you can replace with your actual data

export default function SearchFrom({
  handlePrint,
  print,
  fromData,
  setFromData,
  handleSearch,
  statusOptions,
  handleClick,
  printPermission,
  addPermission,
}) {
  const { vehiclesData, fetchData } = useGlobalData();

  useEffect(() => {
    if (vehiclesData.length === 0) fetchData("vehicles");
  }, []);

  // Handle select/input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFromData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle date change
  const handleDateChange = (name, value) => {
    setFromData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset form
  const handleReset = () => {
    setFromData({
      vehicle_id: "",
      issue_type: "",
      status: "",
    });
  };

  return (
    <Card
      handleSearch={handleSearch}
      print={print}
      handlePrint={handlePrint}
      handleReset={handleReset}
      handleClick={handleClick}
      addBtn={true}
      printBtn={true}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {/* Vehicle */}
        <div>
          <LabelField htmlFor="vehicle_id">Vehicle</LabelField>
          <SelectField
            name="vehicle_id"
            value={fromData?.vehicle_id}
            placeholder="Select vehicle..."
            onChange={handleChange}
            options={vehiclesData}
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

        {/*/!* Income Date *!/*/}
        {/*<div>*/}
        {/*  <LabelField htmlFor="income_date">Income Date</LabelField>*/}
        {/*  <DatePickerField*/}
        {/*    name="income_date"*/}
        {/*    value={fromData?.income_date}*/}
        {/*    onChange={(date) => handleDateChange("income_date", date)}*/}
        {/*  />*/}
        {/*</div>*/}

        {/* Status */}
        <div>
          <LabelField htmlFor="status">Status</LabelField>
          <SelectField
            name="status"
            value={fromData?.status}
            onChange={handleChange}
            placeholder="Select Status..."
            options={statusOptions}
          />
        </div>
      </div>
    </Card>
  );
}
