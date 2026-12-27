import React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Icon from "@/components/ui/Icon";
import Card from "@/components/ui/Card";
import BasicArea from "../chart/appex-chart/BasicArea";
import DefaultMaleAvatar from "@/assets/images/users/default-male-avatar.png";
import DefaultFemaleAvatar from "@/assets/images/users/default-female-avatar.png";
import ProfileCover from "@/assets/images/profile/profile-cover-v1.png";

const Profile = () => {
  const { t } = useTranslation("translation", { keyPrefix: "profilePage" });
  const { user } = useSelector((state) => state.auth);
  const employee = user?.employee;
  const fallbackAvatar =
    String(employee?.gender || user?.gender || "").toLowerCase() === "female"
      ? DefaultFemaleAvatar
      : DefaultMaleAvatar;
  const profileImage =
    user?.image ||
    user?.profileImage ||
    user?.avatar ||
    employee?.image ||
    fallbackAvatar;

  return (
    <div className="mx-auto w-full max-w-[1400px]">
      <div className="profile-page space-y-6">
        <div className="profiel-wrap relative z-[1] items-end justify-between overflow-hidden rounded-2xl border border-slate-200/70 bg-white px-4 pb-6 pt-20 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-slate-950/30 sm:px-8 md:pb-8 md:pt-[104px] lg:flex lg:space-y-0">
          <div
            className="absolute left-0 top-0 z-[-1] h-[160px] w-full bg-slate-900 bg-cover bg-center md:h-[190px]"
            style={{ backgroundImage: `url(${ProfileCover})` }}
            aria-hidden="true"
          >
            <div className="absolute inset-0 bg-slate-950/20" />
          </div>
          <div className="profile-box flex-none text-center md:text-start">
            <div className="items-end md:flex md:space-x-6 rtl:space-x-reverse">
              <div className="flex-none">
                <div className="relative mb-4 ml-auto mr-auto h-[140px] w-[140px] rounded-full bg-white p-1.5 shadow-xl ring-4 ring-white/70 dark:bg-slate-800 dark:ring-slate-700 md:mb-0 md:ml-0 md:mr-0 md:h-[186px] md:w-[186px]">
                  <img
                    src={profileImage}
                    alt={user?.name ? t("profileImage", { name: user.name }) : t("userProfile")}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = fallbackAvatar;
                    }}
                    className="h-full w-full rounded-full object-cover"
                  />
                  <Link
                    to="/settings"
                    aria-label={t("editProfile")}
                    className="absolute right-1 top-[100px] flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-emerald-600 text-white shadow-md transition hover:bg-emerald-700 dark:border-slate-800 md:top-[140px]"
                  >
                    <Icon icon="heroicons:pencil-square" />
                  </Link>
                </div>
              </div>
              <div className="flex-1">
                <div className="mb-1 text-2xl font-bold text-white drop-shadow-sm md:text-3xl">
                  {user?.name || t("user")}
                </div>
                <div className="inline-flex rounded-full border border-white/30 bg-slate-950/30 px-3 py-1 text-sm font-medium text-white backdrop-blur-sm">
                  {employee?.designation?.name ||
                    user?.roles?.[0]?.roleName ||
                    t("user")}
                </div>
              </div>
            </div>
          </div>

          <div className="profile-info-500 grid w-full max-w-[620px] flex-1 grid-cols-1 gap-3 text-left sm:grid-cols-3 lg:ml-8">
            <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/40">
              <div className="mb-1 text-base font-medium text-slate-900 dark:text-slate-300">
                {user?.employeeId || t("notAvailable")}
              </div>
              <div className="text-sm font-light text-slate-600 dark:text-slate-300">
                {t("employeeId")}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/40">
              <div className="mb-1 text-base font-medium text-slate-900 dark:text-slate-300">
                {employee?.company?.name || t("notAvailable")}
              </div>
              <div className="text-sm font-light text-slate-600 dark:text-slate-300">
                {t("company")}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/40">
              <div className="mb-1 text-base font-medium text-slate-900 dark:text-slate-300">
                {employee?.department?.name || t("notAvailable")}
              </div>
              <div className="text-sm font-light text-slate-600 dark:text-slate-300">
                {t("department")}
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-4">
            <Card
              title={t("contactInformation")}
              className="h-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm dark:border-slate-700"
              bodyClass="p-5 md:p-6"
            >
              <ul className="list space-y-6">
                <li className="flex space-x-3 rtl:space-x-reverse">
                  <div className="flex-none text-2xl text-slate-600 dark:text-slate-300">
                    <Icon icon="heroicons:envelope" />
                  </div>
                  <div className="flex-1">
                    <div className="mb-1 text-xs uppercase leading-[12px] text-slate-500 dark:text-slate-300">
                      {t("email")}
                    </div>
                    <a
                      href={`mailto:${user?.email || ""}`}
                      className="text-base text-slate-600 dark:text-slate-50"
                    >
                      {user?.email || t("emailNotAvailable")}
                    </a>
                  </div>
                </li>

                <li className="flex space-x-3 rtl:space-x-reverse">
                  <div className="flex-none text-2xl text-slate-600 dark:text-slate-300">
                    <Icon icon="heroicons:phone-arrow-up-right" />
                  </div>
                  <div className="flex-1">
                    <div className="mb-1 text-xs uppercase leading-[12px] text-slate-500 dark:text-slate-300">
                      {t("phone")}
                    </div>
                    <a
                      href={`tel:${user?.phone || employee?.phone || ""}`}
                      className="text-base text-slate-600 dark:text-slate-50"
                    >
                      {user?.phone || employee?.phone || t("phoneNotAvailable")}
                    </a>
                  </div>
                </li>

                <li className="flex space-x-3 rtl:space-x-reverse">
                  <div className="flex-none text-2xl text-slate-600 dark:text-slate-300">
                    <Icon icon="heroicons:map" />
                  </div>
                  <div className="flex-1">
                    <div className="mb-1 text-xs uppercase leading-[12px] text-slate-500 dark:text-slate-300">
                      {t("location")}
                    </div>
                    <div className="text-base text-slate-600 dark:text-slate-50">
                      {user?.address ||
                        employee?.address ||
                        t("addressNotAvailable")}
                    </div>
                  </div>
                </li>
              </ul>
            </Card>
          </div>
          <div className="col-span-12 lg:col-span-8">
            <Card
              title={t("userOverview")}
              className="h-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm dark:border-slate-700"
              bodyClass="p-5 md:p-6"
            >
              <BasicArea
                height={190}
                categories={t("months", { returnObjects: true })}
                seriesName={t("userOverview")}
              />
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
