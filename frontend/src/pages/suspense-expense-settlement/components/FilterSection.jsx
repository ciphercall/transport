import Select from "react-select";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SearchCard from "@/components/transport/SearchCard.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import React, { useEffect } from "react";
import {
  LabelField,
  SelectField,
  TailwindDatePicker,
} from "@/components/ui/FromField.jsx";
import { useTranslation } from "react-i18next";

export default function FilterSection({
  filters,
  setFilters,
  trips,
  drivers,
  vehicles,
  onSearch,
  onReset,
  handlePrint,
  print,
  printPermission,
  addPermission,
}) {
  const { t } = useTranslation();
  const { employeesData, tripsData, vehiclesData, fetchData } = useGlobalData();

  useEffect(() => {
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (tripsData.length === 0) fetchData("trips");
    if (employeesData.length === 0) fetchData("employees");
  }, [employeesData.length, fetchData, tripsData.length, vehiclesData.length]);

  console.log("filter", filters);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFilters({
      ...filters,
      [name]: type === "number" ? Number(value) : value,
    });
  };

  return (
    <SearchCard
      handleSearch={onSearch}
      handleReset={onReset}
      link="/expense-settles"
      addBtn="true"
      printBtn="true"
      handlePrint={handlePrint}
      print={print}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-3">
        {/*/!* Trip *!/*/}
        {/*<div>*/}
        {/*  <label className="text-xs font-semibold text-slate-400">Trip</label>*/}
        {/*  <Select*/}
        {/*    options={tripsData}*/}
        {/*    value={tripsData.find((t) => t.value === filters.trip_id) || null}*/}
        {/*    onChange={(e) =>*/}
        {/*      setFilters((f) => ({*/}
        {/*        ...f,*/}
        {/*        trip_id: e?.value || "",*/}
        {/*        driver_id: "",*/}
        {/*        vehicle_id: "",*/}
        {/*      }))*/}
        {/*    }*/}
        {/*    placeholder="Select Trip..."*/}
        {/*    className="react-select"*/}
        {/*    classNamePrefix="select"*/}
        {/*    isClearable*/}
        {/*  />*/}
        {/*</div>*/}

        {/*/!* Driver *!/*/}
        {/*<div>*/}
        {/*  <label className="text-xs font-semibold text-slate-400">Driver</label>*/}
        {/*  <Select*/}
        {/*    options={employeesData}*/}
        {/*    value={*/}
        {/*      employeesData.find((d) => d.value === filters.driver_id) || null*/}
        {/*    }*/}
        {/*    onChange={(e) =>*/}
        {/*      setFilters((f) => ({*/}
        {/*        ...f,*/}
        {/*        driver_id: e?.value || "",*/}
        {/*        trip_id: "",*/}
        {/*        vehicle_id: "",*/}
        {/*      }))*/}
        {/*    }*/}
        {/*    placeholder="Select Driver..."*/}
        {/*    className="react-select"*/}
        {/*    classNamePrefix="select"*/}
        {/*    isClearable*/}
        {/*  />*/}
        {/*</div>*/}

        {/*/!* Vehicle *!/*/}
        {/*<div>*/}
        {/*  <label className="text-xs font-semibold text-slate-400">*/}
        {/*    Vehicle*/}
        {/*  </label>*/}
        {/*  <Select*/}
        {/*    options={vehiclesData}*/}
        {/*    value={*/}
        {/*      vehiclesData.find((v) => v.value === filters.vehicle_id) || null*/}
        {/*    }*/}
        {/*    onChange={(e) =>*/}
        {/*      setFilters((f) => ({*/}
        {/*        ...f,*/}
        {/*        vehicle_id: e?.value || "",*/}
        {/*        trip_id: "",*/}
        {/*        driver_id: "",*/}
        {/*      }))*/}
        {/*    }*/}
        {/*    placeholder="Select Vehicle..."*/}
        {/*    className="react-select"*/}
        {/*    classNamePrefix="select"*/}
        {/*    isClearable*/}
        {/*  />*/}
        {/*</div>*/}

        <div>
          <LabelField htmlFor="trip_id">{t("tripSettlements.trip")}</LabelField>

          <SelectField
            id="trip_id"
            name="trip_id"
            options={tripsData}
            value={filters.trip_id || ""}
            onChange={handleChange}
            placeholder={t("tripSettlements.select_trip")}
            isMultiple
            isClearable
          />
        </div>

        <div>
          <LabelField htmlFor="vehicle_id">
            {t("tripSettlements.vehicle")}
          </LabelField>

          <SelectField
            id="vehicle_id"
            name="vehicle_id"
            options={vehiclesData}
            value={filters.vehicle_id || ""}
            onChange={handleChange}
            placeholder={t("tripSettlements.select_vehicle")}
            isMultiple
            isClearable
          />
        </div>

        <div>
          <LabelField htmlFor="driver_id">
            {t("tripSettlements.driver")}
          </LabelField>

          <SelectField
            id="driver_id"
            name="driver_id"
            options={employeesData}
            value={filters.driver_id || ""}
            onChange={handleChange}
            placeholder={t("tripSettlements.select_driver")}
            isMultiple
            isClearable
          />
        </div>

        {/* Date */}
        <div>
          <LabelField htmlFor="status">
            {t("tripSettlements.start_end_date")}
          </LabelField>
          <TailwindDatePicker
            value={{
              startDate: filters?.start_date || null,
              endDate: filters?.end_date || null,
            }}
            onChange={(newValue) => {
              setFilters((prev) => ({
                ...prev,
                start_date: newValue?.startDate || "",
                end_date: newValue?.endDate || "",
              }));
            }}
            inputClassName="h-10"
          />
        </div>
      </div>
    </SearchCard>
  );
}
