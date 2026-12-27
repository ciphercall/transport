import { useTranslation } from "react-i18next";
// import React from 'react';
import React, { useState } from "react";
import Dropdown from "@/components/ui/Dropdown";
import Icon from "@/components/ui/Icon";
import { Menu, Transition } from "@headlessui/react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logOut } from "@/store/api/auth/authSlice";

import DefaultMaleAvatar from "@/assets/images/users/default-male-avatar.png";
import DashboardService from "@/services/DashboardService";
import { toast } from "react-toastify";
import ScmLoginSyncModal from "@/components/integration/ScmLoginSyncModal";
import { clearCache } from "@/helpers/cacheHelpers";
import useCacheClear from "@/hooks/useCacheClear";

async function empSync(t) {
  try {
    await new DashboardService().empSync();

    toast.success(t("mainHeader.Emp Sync!"));
  } catch (err) {
    console.log(err);
    toast.error(t("mainHeader.Something went wrong!"));
  }
}

const ProfileLabel = () => {
  const { t } = useTranslation();
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="flex items-center">
      <div className="flex-1 ltr:mr-[10px] rtl:ml-[10px]">
        <div className="h-7 w-7 rounded-full lg:h-8 lg:w-8">
          <img
            src={DefaultMaleAvatar}
            alt={t("mainHeader.User profile")}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = DefaultMaleAvatar;
            }}
            className="block h-full w-full rounded-full object-cover"
          />
        </div>
      </div>
      <div className="hidden flex-none items-center overflow-hidden text-ellipsis whitespace-nowrap text-sm font-normal text-slate-600 dark:text-white lg:flex">
        <span className="block w-[85px] overflow-hidden text-ellipsis whitespace-nowrap">
          {user?.name || t("mainHeader.No user found")}
        </span>
        <span className="inline-block text-base ltr:ml-[10px] rtl:mr-[10px]">
          <Icon icon="heroicons-outline:chevron-down"></Icon>
        </span>
      </div>
    </div>
  );
};

const Profile = () => {
  const { clearing } = useCacheClear();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [scmSyncOpen, setScmSyncOpen] = useState(false);

  const handleLogout = () => {
    // Clear user data from local storage
    localStorage.removeItem("user");
    dispatch(logOut());
  };

  const ProfileMenu = [
    {
      label: "Profile",
      icon: "heroicons-outline:user",

      action: () => {
        navigate("/profile");
      },
    },
    {
      label: "Chat",
      icon: "heroicons-outline:chat",
      action: () => {
        navigate("/chat");
      },
    },
    {
      label: "Email",
      icon: "heroicons-outline:mail",
      action: () => {
        navigate("/email");
      },
    },
    {
      label: "Todo",
      icon: "heroicons-outline:clipboard-check",
      action: () => {
        navigate("/todo");
      },
    },
    // {
    //   label: 'Settings',
    //   icon: 'heroicons-outline:cog',
    //   action: () => {
    //     navigate('/settings');
    //   }
    // },
    // {
    //   label: 'Price',
    //   icon: 'heroicons-outline:credit-card',
    //   action: () => {
    //     navigate('/pricing');
    //   }
    // },
    // {
    //   label: 'Faq',
    //   icon: 'heroicons-outline:information-circle',
    //   action: () => {
    //     navigate('/faq');
    //   }
    // },
    {
      label: "Cache Clear",
      icon: "heroicons-outline:trash",
      action: async () => await clearCache(t),
    },
    {
      label: "Employee Sync",
      icon: "heroicons-outline:user-plus",
      action: async () => await empSync(t),
    },
    // {
    //   label: "Supply Chain Sync",
    //   icon: "mdi:database-sync-outline",
    //   action: () => {
    //     setScmSyncOpen(true);
    //   },
    // },
    {
      label: "Logout",
      icon: "heroicons-outline:login",
      action: handleLogout,
    },
  ];

  return (
    <>
      {/* <Dropdown label={<ProfileLabel />} classMenuItems="w-[180px] top-[58px]"> */}
      <Dropdown label={<ProfileLabel />} classMenuItems="w-[200px] top-[58px]">
        {ProfileMenu.map((item, index) => (
          <Menu.Item
            key={index}
            disabled={item.label === "Cache Clear" && clearing}
          >
            {({ active }) => (
              <button
                type="button"
                disabled={item.label === "Cache Clear" && clearing}
                aria-busy={item.label === "Cache Clear" && clearing}
                onClick={() => item.action()}
                className={`group w-full px-2 py-1 text-left disabled:cursor-wait disabled:opacity-60 ${
                  item.hasDivider || item.label === "Cache Clear"
                    ? "mt-1 border-t border-slate-100 pt-2 dark:border-slate-700"
                    : ""
                }`}
              >
                <div
                  className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                    active
                      ? "bg-slate-100 text-slate-900 dark:bg-slate-700/80 dark:text-white"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 flex-none items-center justify-center rounded-lg transition-colors ${
                      active
                        ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/30"
                        : "bg-slate-100 text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-600 dark:bg-slate-700 dark:text-slate-300 dark:group-hover:bg-emerald-500/10 dark:group-hover:text-emerald-300"
                    }`}
                  >
                    <Icon
                      icon={
                        item.label === "Cache Clear" && clearing
                          ? "heroicons-outline:refresh"
                          : item.icon
                      }
                      className={
                        item.label === "Cache Clear" && clearing
                          ? "animate-spin text-lg"
                          : "text-lg"
                      }
                    />
                  </span>
                  <span className="text-sm font-medium leading-5">
                    {t(
                      `mainHeader.${item.label === "Cache Clear" && clearing ? "Clearing cache..." : item.label}`,
                    )}
                  </span>
                  {active && (
                    <Icon
                      icon="heroicons-outline:chevron-right"
                      className="ml-auto text-base opacity-60 rtl:rotate-180"
                    />
                  )}
                </div>
              </button>
            )}
          </Menu.Item>
        ))}
      </Dropdown>
      <ScmLoginSyncModal
        open={scmSyncOpen}
        onClose={() => {
          setScmSyncOpen(false);
        }}
      />
    </>
  );
};

export default Profile;
