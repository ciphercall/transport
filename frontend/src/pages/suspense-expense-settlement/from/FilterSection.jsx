import Select from "react-select";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useTranslation } from "react-i18next";

export default function FilterSection({
  filters,
  setFilters,
  trips,
  drivers,
  vehicles,
  onSearch,
  onReset,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "tripSettlements",
  });

  return (
    <Card title={t("search_suspense")}>
      <div className="grid grid-cols-1 items-end md:grid-cols-4 md:gap-3">
        {/* Trip */}
        <div className="col-span-3">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-300">
            {t("trip")}
          </label>
          <Select
            options={trips}
            value={trips.find((t) => t.value === filters.trip_id) || null}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                trip_id: e?.value || "",
                driver_id: "",
                vehicle_id: "",
              }))
            }
            className="react-select"
            classNamePrefix="select"
            isClearable
          />
        </div>

        {/*/!* Driver *!/*/}
        {/*<div>*/}
        {/*  <label className="text-xs font-semibold text-slate-500 dark:text-slate-300">*/}
        {/*    Driver*/}
        {/*  </label>*/}
        {/*  <Select*/}
        {/*    options={drivers}*/}
        {/*    value={drivers.find((t) => t.value === filters.driver_id) || null}*/}
        {/*    onChange={(e) =>*/}
        {/*      setFilters((f) => ({*/}
        {/*        ...f,*/}
        {/*        driver_id: e?.value || "",*/}
        {/*        trip_id: "",*/}
        {/*        vehicle_id: "",*/}
        {/*      }))*/}
        {/*    }*/}
        {/*    className="react-select"*/}
        {/*    classNamePrefix="select"*/}
        {/*    isClearable*/}
        {/*  />*/}
        {/*</div>*/}

        {/*/!* Vehicle *!/*/}
        {/*<div>*/}
        {/*  <label className="text-xs font-semibold text-slate-500 dark:text-slate-300">*/}
        {/*    Vehicle*/}
        {/*  </label>*/}
        {/*  <Select*/}
        {/*    options={vehicles}*/}
        {/*    value={vehicles.find((t) => t.value === filters.vehicle_id) || null}*/}
        {/*    onChange={(e) =>*/}
        {/*      setFilters((f) => ({*/}
        {/*        ...f,*/}
        {/*        vehicle_id: e?.value || "",*/}
        {/*        trip_id: "",*/}
        {/*        driver_id: "",*/}
        {/*      }))*/}
        {/*    }*/}
        {/*    className="react-select"*/}
        {/*    classNamePrefix="select"*/}
        {/*    isClearable*/}
        {/*  />*/}
        {/*</div>*/}

        {/* Buttons */}
        <div className="mt-4 flex items-center justify-end gap-2 md:mt-0 md:justify-start">
          <Button
            className="w-full bg-blue-600 py-[10px] text-xs text-white"
            icon="heroicons:magnifying-glass"
            onClick={onSearch}
          >
            {t("search")}
          </Button>

          <Button
            className="bg-rose-600 px-8 py-[10px] text-xs text-white md:px-14"
            icon="heroicons:arrow-path"
            onClick={onReset}
          >
            {t("reset")}
          </Button>
        </div>
      </div>
    </Card>
  );
}
