import clsx from "clsx";
// import Select from "react-select";
import { Switch } from "@headlessui/react";
import { components } from "react-select";
import Select from "react-select";
import { ChevronDownIcon } from "@heroicons/react/16/solid";
import Datepicker from "react-tailwindcss-datepicker";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

export const InputField = ({
  type,
  placeholder,
  value,
  onChange,
  className,
  isDisabled,
  name,
  ...props
}) => {
  const { i18n } = useTranslation();
  const bnPlaceholders = {
    "Search keyword...": "অনুসন্ধানের শব্দ লিখুন...",
    "Trip, voucher, vehicle, driver": "ট্রিপ, ভাউচার, যানবাহন, চালক",
    "Outside vehicle": "বাহ্যিক যানবাহন",
    "Enter Job ID...": "কাজের আইডি লিখুন...",
    "Enter Request ID...": "অনুরোধের আইডি লিখুন...",
    "Vehicle No, Reg No, Plate, Engine, Chassis": "যানবাহন নং, রেজি নং, প্লেট, ইঞ্জিন, চেসিস",
  };
  const localizedPlaceholder = i18n.language?.startsWith("bn")
    ? bnPlaceholders[placeholder] || placeholder
    : placeholder;
  return (
    <input
      type={type}
      name={name}
      placeholder={localizedPlaceholder}
      value={value}
      onChange={onChange}
      disabled={isDisabled}
      {...props}
      className={clsx(
        "w-full rounded border px-2 py-2.5 text-sm outline-none transition-all duration-300",
        // Light mode
        "border-gray-300 bg-white text-gray-900 hover:border-green-500",
        // Focus
        "focus:border-green-500 focus:ring-1 focus:ring-green-400",
        // Dark mode
        "dark:border-gray-700 dark:bg-gray-800 dark:text-gray-50 dark:hover:border-green-500",
        className,
      )}
    />
  );
};

export const TextareaField = ({
  placeholder,
  value,
  onChange,
  className,
  name,
  ...props
}) => {
  return (
    <textarea
      placeholder={placeholder}
      value={value}
      name={name}
      {...props}
      onChange={onChange}
      className={clsx(
        "h-[43px] w-full rounded-md border px-2 py-2 text-sm outline-none",
        // Light mode
        "border-gray-300 bg-white text-gray-900 hover:border-green-500",
        // Focus
        "focus:border-green-500 focus:ring-1 focus:ring-green-400",
        // Dark mode
        "dark:border-gray-700 dark:bg-gray-800 dark:text-gray-50 dark:hover:border-green-500",
        className,
      )}
    />
  );
};

export const LabelField = ({ htmlFor, className, children, ...props }) => {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "reportsPage" });
  const labelKeys = { Trip: "trip", Head: "head", Customer: "customer", Supplier: "supplier", Driver: "driver", Vehicle: "vehicle", "Fuel Type": "fuelType", "Trip Type": "tripType", "Vehicle Arrangement": "vehicleArrangement", "Any Keyword": "anyKeyword", "Start To End Date": "dateRange", Company: "company", Rent: "rent", Up: "up", Down: "down", "Own Vehicle": "ownVehicle", "Outside Vehicle": "outsideVehicle", Station: "station", Search: "search", "Job ID": "jobId", "Request ID": "requestId", Source: "source", Workshop: "workshop", Sector: "sector", "Request Status": "requestStatus", "Cost Type": "costType", "Cost Range": "costRange", "Min Cost": "minCost", "Max Cost": "maxCost", Ownership: "ownership", "Date Type": "dateType", "Job Type": "jobType", Priority: "priority", Status: "status" };
  const label = typeof children === "string" ? labelKeys[children] : null;
  return (
    <label
      htmlFor={htmlFor}
      {...props}
      className={clsx(
        "block pb-2 text-sm font-medium capitalize text-gray-700 dark:text-gray-100",
        className,
      )}
    >
      {label
        ? i18n.language?.startsWith("bn") && ["head", "station", "jobId", "requestId", "source", "workshop", "sector", "requestStatus", "costType", "costRange", "minCost", "maxCost", "ownership", "dateType", "jobType", "priority", "status"].includes(label)
          ? { head: "হেড", station: "স্টেশন", jobId: "কাজের আইডি", requestId: "অনুরোধের আইডি", source: "উৎস", workshop: "ওয়ার্কশপ", sector: "সেক্টর", requestStatus: "অনুরোধের অবস্থা", costType: "খরচের ধরন", costRange: "খরচের পরিসর", minCost: "সর্বনিম্ন খরচ", maxCost: "সর্বোচ্চ খরচ", ownership: "মালিকানা", dateType: "তারিখের ধরন", jobType: "কাজের ধরন", priority: "অগ্রাধিকার", status: "অবস্থা" }[label]
          : t(label, { defaultValue: children })
        : children}
    </label>
  );
};

const DropdownIndicator = (props) => {
  const { selectProps, isFocused, isDisabled } = props;
  const menuIsOpen = selectProps.menuIsOpen;

  return (
    <components.DropdownIndicator {...props}>
      <ChevronDownIcon
        className={`h-5 w-5 text-gray-400 transition-transform duration-300 dark:text-gray-400 ${
          menuIsOpen ? "rotate-180" : "rotate-0"
        }`}
      />
    </components.DropdownIndicator>
  );
};

export const SelectField = ({
  options = [],
  value,
  onChange,
  className,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  isSearchable = true,
  isClearable = true,
  isMultiple = false,
  disabled,
  name,
  ...props
}) => {
  const { i18n } = useTranslation();
  const localizedPlaceholder = i18n.language?.startsWith("bn")
    ? /^select\b/i.test(String(placeholder))
      ? "নির্বাচন করুন"
      : placeholder
    : placeholder === "Select..."
      ? "Select Option"
      : placeholder;
  const translatedLabels = {
    All: "সব", "Inside Fuel": "অভ্যন্তরীণ জ্বালানি", "Outside Fuel": "বাহ্যিক জ্বালানি",
    Company: "কোম্পানি", Rent: "ভাড়া", Up: "আপ", Down: "ডাউন",
    "Own Vehicle": "নিজস্ব যানবাহন", "Outside Vehicle": "বাহ্যিক যানবাহন",
    Active: "সক্রিয়", Inactive: "নিষ্ক্রিয়",
    Open: "খোলা", Completed: "সম্পন্ন", Billed: "বিলকৃত", Pending: "অপেক্ষমাণ", Approved: "অনুমোদিত", Rejected: "প্রত্যাখ্যাত", Low: "কম", Medium: "মাঝারি", High: "উচ্চ", Critical: "জরুরি", Urgent: "জরুরি", Corrective: "সংশোধনমূলক", Preventive: "প্রতিরোধমূলক", Inspection: "পরিদর্শন", Emergency: "জরুরি", Internal: "অভ্যন্তরীণ", External: "বাহ্যিক", Warranty: "ওয়ারেন্টি", "Created Date": "তৈরির তারিখ", "Approved Date": "অনুমোদনের তারিখ", "Completed Date": "সম্পন্নের তারিখ", Maintenance: "রক্ষণাবেক্ষণ", Fuel: "জ্বালানি", Repair: "মেরামত", Other: "অন্যান্য", "Custom Range": "কাস্টম পরিসর", "Low (0 – 10,000)": "কম (০ – ১০,০০০)", "Medium (10,001 – 50,000)": "মাঝারি (১০,০০১ – ৫০,০০০)", "High (50,001+)": "উচ্চ (৫০,০০১+)",
  };
  const displayOptions = i18n.language?.startsWith("bn")
    ? options.map((option) => ({ ...option, label: translatedLabels[option.label] || option.label }))
    : options;
  const getSelectedOption = () => {
    if (!value) return isMultiple ? [] : null;

    if (isMultiple) {
      if (Array.isArray(value)) {
        return value.map((v) =>
          typeof v === "object" ? v : displayOptions.find((o) => o.value === v),
        );
      }
      return [];
    } else {
      if (typeof value === "object" && value !== null) return value;
      return displayOptions.find((option) => option.value === value) || null;
    }
  };

  const handleChange = (selected) => {
    if (onChange) {
      const event = {
        target: {
          name: name || "",
          value: isMultiple
            ? selected
              ? selected.map((item) => item.value)
              : []
            : selected
              ? selected.value
              : "",
        },
      };
      onChange(event, selected);
    }
  };

  return (
    <Select
      options={displayOptions}
      value={getSelectedOption()}
      onChange={handleChange}
      isSearchable={isSearchable}
      isClearable={isClearable}
      isMulti={isMultiple}
        placeholder={localizedPlaceholder}
      isDisabled={disabled}
      components={{
        DropdownIndicator,
      }}
      className={clsx("text-sm", className)}
      classNames={{
        control: (state) =>
          clsx(
            "w-full min-h-[40px] rounded-md border px-0.5 py-[2px]",
            "bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50",
            "border-gray-300 dark:border-gray-700",
            state.isFocused && "border-green-500 ring-1 ring-green-400",
            "hover:border-green-500",
          ),
        menu: () =>
          clsx(
            "absolute mt-1 w-full rounded-md shadow-lg",
            "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700",
          ),
        option: (state) =>
          clsx(
            "cursor-pointer px-2 py-2 rounded",
            state.isSelected
              ? "bg-green-500 text-white"
              : state.isFocused
                ? "bg-green-100 dark:bg-gray-700 text-gray-900 dark:text-gray-50"
                : "text-gray-900 dark:text-gray-50",
          ),
        singleValue: () => clsx("text-gray-900 dark:text-gray-50"),
        placeholder: () => clsx("text-gray-400 dark:text-gray-400"),
        input: () => clsx("text-gray-900 dark:text-gray-50"),
      }}
      styles={{
        control: (base, state) => ({
          ...base,
          borderColor: state.isFocused ? "#22c55e" : base.borderColor, // green-500
          boxShadow: state.isFocused ? "0 0 0 1px #22c55e" : base.boxShadow,
          "&:hover": {
            borderColor: "#22c55e",
          },
        }),

        menu: (base) => ({
          ...base,
          zIndex: 9999,
          backgroundColor: "#fff",
        }),

        multiValue: (base) => ({
            ...base,
            maxWidth: 300,
          }),

        menuPortal: (base) => ({
          ...base,
          zIndex: 9999,
        }),
      }}
      {...props}
    />
  );
};

export const SearchableSelect = (props) => {
  return <SelectField {...props} isSearchable={true} />;
};

export const OptionField = ({ htmlFor, className, children, ...props }) => {
  return (
    <label
      htmlFor={htmlFor}
      {...props}
      className={clsx(
        "block pb-2 text-sm font-medium text-gray-700 dark:text-gray-100",
        className,
      )}
    >
      {children}
    </label>
  );
};

export const AnimatedInputField = ({
  type,
  value,
  onChange,
  label,
  className,
  name,
  ...props
}) => {
  return (
    <div className="relative h-12">
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        {...props}
        className={clsx(
          "peer absolute left-0 top-0 h-full w-full border px-2 py-4 text-sm text-gray-700 dark:text-gray-200 " +
            "z-[1] rounded border-gray-500 bg-transparent outline-none focus:border-[1.5px]" +
            "focus:border-green-500",
          className,
        )}
        placeholder=" "
      />
      <label
        className={clsx(
          "absolute left-2 top-4 bg-white px-1 text-sm text-[#80868b] transition-all dark:bg-gray-900" +
            " pointer-events-none duration-300 ease-in-out peer-focus:left-[0.8rem] peer-focus:top-[-0.5rem]" +
            " peer-focus:z-10 peer-focus:text-[0.75rem] peer-focus:font-medium peer-focus:text-green-500" +
            " peer-placeholder-shown:left-2 peer-placeholder-shown:top-1.5 peer-placeholder-shown:text-sm" +
            " peer-not-placeholder-shown:top-[-0.5rem] peer-not-placeholder-shown:left-[0.8rem]" +
            " peer-not-placeholder-shown:text-[0.75rem] peer-not-placeholder-shown:font-medium" +
            " peer-not-placeholder-shown:z-10",
        )}
      >
        {label}
      </label>
    </div>
  );
};

export const UiSwitch = ({ enabled, setEnabled }) => {
  return (
    <Switch
      checked={enabled}
      onChange={setEnabled}
      className={clsx(
        "relative inline-flex h-[30px] w-[55px] flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
        enabled ? "bg-green-500" : "bg-gray-200 dark:bg-gray-700",
      )}
    >
      <span
        aria-hidden="true"
        className={clsx(
          "inline-block h-[26px] w-[26px] translate-x-0 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out",
          enabled ? "translate-x-6" : "translate-x-0",
        )}
      />
    </Switch>
  );
};

export const DatePickerField = ({
  value,
  onChange,
  className,
  name,
  minDate,
  maxDate,
  ...props
}) => {
  // Format the date to YYYY-MM-DD format which is required by input[type="date"]
  const formatDate = (date) => {
    if (!date) return "";

    // If it's already in the correct format, return as is
    if (typeof date === "string" && date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return date;
    }

    // If it's a Date object, format it
    const d = new Date(date);
    if (isNaN(d.getTime())) return "";

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const handleChange = (e) => {
    const newValue = e.target.value;
    // Pass the raw date string to the parent component
    onChange(newValue);
  };

  return (
    <div className="relative h-[43px]">
      <input
        type="date"
        name={name}
        value={formatDate(value)}
        onChange={handleChange}
        min={minDate}
        max={maxDate}
        {...props}
        className={clsx(
          // Base layout
          "absolute left-0 top-0 h-full w-full rounded border px-2 py-2 text-sm outline-none",
          // Light mode
          "border-gray-300 bg-white text-gray-900 hover:border-green-500",
          // Focus
          "focus:border-green-500 focus:ring-1 focus:ring-green-400",
          // Dark mode
          "dark:border-gray-700 dark:bg-gray-800 dark:text-gray-50 dark:hover:border-green-500",
          className,
        )}
      />
    </div>
  );
};

export const DateTimePickerField = ({
  value,
  onChange,
  className,
  name,
  minDateTime,
  maxDateTime,
  ...props
}) => {
  // Convert Date / string → YYYY-MM-DDTHH:mm
  const toInputValue = (dateTime) => {
    if (!dateTime) return "";

    const d = new Date(dateTime);
    if (isNaN(d.getTime())) return "";

    const pad = (n) => String(n).padStart(2, "0");

    return (
      `${d.getFullYear()}-` +
      `${pad(d.getMonth() + 1)}-` +
      `${pad(d.getDate())}T` +
      `${pad(d.getHours())}:` +
      `${pad(d.getMinutes())}`
    );
  };

  const handleChange = (e) => {
    const value = e.target.value; // YYYY-MM-DDTHH:mm
    if (!value) return;

    // 🔑 Always send ISO string back
    onChange(new Date(value).toISOString());
  };

  return (
    <div className="relative h-[43px]">
      <input
        type="datetime-local"
        name={name}
        value={toInputValue(value)}
        onChange={handleChange}
        min={minDateTime ? toInputValue(minDateTime) : undefined}
        max={maxDateTime ? toInputValue(maxDateTime) : undefined}
        {...props}
        className={clsx(
          "absolute left-0 top-0 h-full w-full rounded border px-2 py-2 text-sm outline-none",
          "border-gray-300 bg-white text-gray-900 hover:border-green-500",
          "focus:border-green-500 focus:ring-1 focus:ring-green-400",
          "dark:border-gray-700 dark:bg-gray-800 dark:text-gray-50 dark:hover:border-green-500",
          className,
        )}
      />
    </div>
  );
};

export const TailwindDatePicker = ({
  value,
  onChange,
  className = "",
  ...props
}) => {
  const { i18n } = useTranslation();
  const COLORS = [
    "blue",
    "orange",
    "yellow",
    "red",
    "purple",
    "amber",
    "lime",
    "green",
    "emerald",
    "teal",
    "cyan",
    "sky",
    "indigo",
    "violet",
    "fuchsia",
    "pink",
    "rose",
  ];

  // 🌈 Random color state
  const [primaryColor, setPrimaryColor] = useState("emerald");

  // 🎨 Change color on mount
  useEffect(() => {
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    setPrimaryColor(randomColor);
  }, []); // run once when component mounts

  return (
    <div className="w-full">
      <Datepicker
        {...props}
        value={value}
        onChange={onChange}
        placeholder={
          props.placeholder ||
          (i18n.language?.startsWith("bn")
            ? "শুরু তারিখ ~ শেষ তারিখ"
            : "DD/MM/YYYY ~ DD/MM/YYYY")
        }
        showShortcuts={true}
        primaryColor={primaryColor}
        displayFormat="DD/MM/YYYY"
        inputClassName={clsx(
          "w-full h-11 rounded border px-3 pr-10 text-sm outline-none",
          "border-gray-300 bg-white text-gray-900 hover:border-green-500",
          "focus:border-green-500 focus:ring-1 focus:ring-green-400",
          "dark:border-gray-700 dark:bg-gray-800 dark:text-gray-50 dark:hover:border-green-500",
          className,
        )}
      />
    </div>
  );
};

// export const DateTimePickerField = ({
//   value,
//   onChange,
//   className,
//   name,
//   minDateTime,
//   maxDateTime,
//   ...props
// }) => {
//   // Format value for <input type="datetime-local">
//   const formatDateTime = (dateTime) => {
//     if (!dateTime) return "";
//
//     // If already formatted correctly
//     if (
//       typeof dateTime === "string" &&
//       dateTime.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
//     ) {
//       return dateTime;
//     }
//
//     const d = new Date(dateTime);
//     if (isNaN(d.getTime())) return "";
//
//     const year = d.getFullYear();
//     const month = String(d.getMonth() + 1).padStart(2, "0");
//     const day = String(d.getDate()).padStart(2, "0");
//     const hours = String(d.getHours()).padStart(2, "0");
//     const minutes = String(d.getMinutes()).padStart(2, "0");
//
//     return `${year}-${month}-${day}T${hours}:${minutes}`;
//   };
//
//   // Handle input change
//   const handleChange = (e) => {
//     const newValue = e.target.value; // "YYYY-MM-DDTHH:mm"
//     const date = new Date(newValue);
//
//     // Convert to 12-hour format with AM/PM for saving
//     const formatted = date.toLocaleString("en-US", {
//       month: "numeric",
//       day: "numeric",
//       year: "numeric",
//       hour: "numeric",
//       minute: "2-digit",
//       hour12: true,
//     });
//
//     // Example output: "11/15/2025, 3:08PM"
//     onChange(formatted);
//   };
//
//   return (
//     <div className="relative h-[43px]">
//       <input
//         type="datetime-local"
//         name={name}
//         value={formatDateTime(value)}
//         onChange={handleChange}
//         min={minDateTime}
//         max={maxDateTime}
//         {...props}
//         className={clsx(
//           "absolute left-0 top-0 h-full w-full rounded border px-2 py-2 text-sm outline-none",
//           "border-gray-300 bg-white text-gray-900 hover:border-green-500",
//           "focus:border-green-500 focus:ring-1 focus:ring-green-400",
//           "dark:border-gray-700 dark:bg-gray-800 dark:text-gray-50 dark:hover:border-green-500",
//           className,
//         )}
//       />
//     </div>
//   );
// };
