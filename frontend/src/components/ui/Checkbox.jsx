import React from 'react';
import CheckImage from '@/assets/images/icon/ck-white.svg';
import clsx from "clsx";
const Checkbox = ({
  id,
  dataIndex = 0,
  disabled,
  label,
  value,
  labelClass,
  name,
  onChange,
  activeClass = 'ring-black-500  bg-slate-900 dark:bg-slate-700 dark:ring-slate-700 '
}) => {
  return (
    <label
      className={`flex items-center ${
        disabled ? "cursor-not-allowed" : "cursor-pointer"
      }`}
      id={id}
    >
      <input
        type="checkbox"
        className="hidden"
        dataIndex={dataIndex}
        name={name}
        checked={value}
        onChange={onChange}
        htmlFor={id}
        disabled={disabled}
      />
      <span
        className={`border-slate-1000 relative inline-flex h-4 w-4 flex-none rounded border transition-all duration-150 dark:border-slate-800 ltr:mr-2 rtl:ml-2 ${
          value
            ? activeClass + " ring-2 ring-offset-2 dark:ring-offset-slate-800"
            : "bg-sky-300 dark:border-slate-100 dark:bg-sky-300"
        } `}
      >
        {value && (
          <img
            src={CheckImage}
            alt=""
            className="m-auto block h-[10px] w-[10px]"
          />
        )}
      </span>
      <span
        className={clsx(
          "text-slate-1000 capitalize leading-6 dark:text-white select-none",
          labelClass
        )}
      >
        {label}
      </span>
    </label>
  );
};

export default Checkbox;
