import { useEffect } from "react";
import {
  LabelField,
  SelectField,
  DatePickerField,
} from "@/components/ui/FromField.jsx";
import Flatpickr from "react-flatpickr";
import dayjs from "dayjs";
import SearchCard from "@/components/transport/SearchCard.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";

export default function IncomeSearch({
  handlePrint,
  print,
  fromData,
  setFromData,
  handleSearch,
  statusOptions,
  handleClick,
  tripList,
  customerList,
  driverList,
  vehicleList,
  printPermission,
  addPermission,
}) {
  const { tripsData, vehiclesData, employeesData, customerData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (employeesData.length === 0) fetchData("employees");
    if (customerData.length === 0) fetchData("customers");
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
      trip_id: "",
      customer_id: "",
      driver_id: "",
      vehicle_id: "",
      status: "",
      start: "",
      end: "",
    });
  };

  console.log("fromData", fromData);

  return (
    <SearchCard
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        {/* Trip */}
        <div>
          <LabelField htmlFor="trip_id">Trip</LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={tripsData}
            value={fromData.trip_id}
            onChange={handleChange}
          />
        </div>
        {/* Customer */}
        <div>
          <LabelField htmlFor="customer_id">Customer</LabelField>
          <SelectField
            id="customer_id"
            name="customer_id"
            options={customerData}
            value={fromData.customer_id}
            onChange={handleChange}
          />
        </div>
        {/* Driver */}
        <div>
          <LabelField htmlFor="driver_id">Driver</LabelField>
          <SelectField
            id="driver_id"
            name="driver_id"
            options={employeesData}
            value={fromData.driver_id}
            onChange={handleChange}
          />
        </div>

        {/* Vehicle */}
        <div>
          <LabelField htmlFor="vehicle_id">Vehicle</LabelField>
          <SelectField
            id="vehicle_id"
            name="vehicle_id"
            options={vehiclesData}
            value={fromData.vehicle_id}
            onChange={handleChange}
          />
        </div>
        {/* Status */}
        <div>
          <LabelField htmlFor="status">Status</LabelField>
          <SelectField
            name="status"
            value={fromData.status}
            onChange={handleChange}
            placeholder="Select Status..."
            options={statusOptions}
          />
        </div>
        {/* Income Date */}
        <div>
          <LabelField htmlFor="start">Start Date</LabelField>
          <DatePickerField
            name="start"
            value={fromData.start}
            onChange={(date) => handleDateChange("start", date)}
          />
        </div>
        {/* Income Date */}
        <div>
          <LabelField htmlFor="end">end Date</LabelField>
          <DatePickerField
            name="end"
            value={fromData.end}
            onChange={(date) => handleDateChange("end", date)}
          />
        </div>

        {/*<div>*/}
        {/*  <label className="form-label">Start date</label>*/}
        {/*  <Flatpickr*/}
        {/*    placeholder="YY-MM-DD"*/}
        {/*    value={fromData.start}*/}
        {/*    className="flatpickr-input w-full rounded border border-gray-600 bg-transparent px-2 py-2 text-sm hover:border-gray-400"*/}
        {/*    onChange={(date) =>*/}
        {/*      setFromData((prev) => ({*/}
        {/*        ...prev,*/}
        {/*        start: date?.[0] ? dayjs(date[0]).format("YYYY-MM-DD") : "",*/}
        {/*      }))*/}
        {/*    }*/}
        {/*  />*/}
        {/*</div>*/}
        {/*<div>*/}
        {/*  <label className="form-label">End date</label>*/}
        {/*  <Flatpickr*/}
        {/*    placeholder="YY-MM-DD"*/}
        {/*    value={fromData.end}*/}
        {/*    className="flatpickr-input w-full rounded border border-gray-600 bg-transparent px-2 py-2 text-sm hover:border-gray-400"*/}
        {/*    onChange={(date) =>*/}
        {/*      setFromData((prev) => ({*/}
        {/*        ...prev,*/}
        {/*        end: date?.[0] ? dayjs(date[0]).format("YYYY-MM-DD") : "",*/}
        {/*      }))*/}
        {/*    }*/}
        {/*  />*/}
        {/*</div>*/}
      </div>
    </SearchCard>
  );
}
