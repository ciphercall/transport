import React, { useState } from "react";
import { DatePickerField } from "@/components/ui/FromField.jsx";

export default function VehicleDetails() {
  const [formData, setFormData] = useState({
    date: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  return (
    <div className="rounded-lg border border-gray-500 shadow-md shadow-gray-500 dark:border-green-500">
      <div className="">
        <div className="to-black grid grid-cols-2 items-center rounded-t-lg bg-gradient-to-r from-gray-300 to-gray-400 p-4 text-gray-100 dark:from-teal-900 dark:via-green-800">
          <h6 className="text-lg font-semibold">Vehicle Details</h6>
          <DatePickerField
            id="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            placeholder="Select Date"
          />
        </div>

        <div className="">
          <p>hgfghfg</p>
        </div>
      </div>
    </div>
  );
}
