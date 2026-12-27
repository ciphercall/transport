import { useTranslation } from "react-i18next";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { menuItems } from "@/constant/data";
import Icon from "@/components/ui/Icon";
import { NavLink, useLocation } from "react-router-dom";
import AuthorizationService from "@/services/AuthorizationService";

const HorizentalMenu = () => {
  const { t } = useTranslation();
  const [moreOpen, setMoreOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(null);
  const moreMenuRef = useRef(null);
  const closeTimerRef = useRef(null);
  const { pathname } = useLocation();
  const authorization = useMemo(() => new AuthorizationService(), []);

  const visibleMenus = useMemo(
    () =>
      menuItems
        .filter((item) => !item.isHeadr && !authorization.hide(item?.hideFor))
        .map((item) => ({
          ...item,
          child: item.child?.filter(
            (child) =>
              child?.childtitle && authorization.canShow(child?.permission),
          ),
        }))
        .filter((item) => !item.child || item.child.length > 0),
    [authorization],
  );

  const isLinkActive = (link) =>
    Boolean(
      link &&
        (pathname === `/${link}` || pathname.startsWith(`/${link}/`)),
    );

  const isMenuActive = (item) =>
    [item.link, ...(item.child || []).map((child) => child.childlink)]
      .filter(Boolean)
      .some(isLinkActive);

  const primaryMenuNames = new Set(["DashBoard", "Accounts", "Trips"]);
  const primaryMenus = visibleMenus.filter((item) =>
    primaryMenuNames.has(item.title),
  );
  const primaryMenuTitles = new Set(primaryMenus.map((item) => item.title));
  const moreGroups = visibleMenus.filter(
    (item) => !primaryMenuTitles.has(item.title),
  );
  const moreChildren = moreGroups.flatMap((item) =>
    item.child?.length
      ? item.child
      : item.link
        ? [{ childtitle: item.title, childlink: item.link, childicon: item.icon }]
        : [],
  );
  const headerMenus = moreChildren.length
    ? [
        ...primaryMenus,
        {
          title: "More",
          icon: "heroicons-outline:dots-horizontal",
          child: moreChildren,
          groups: moreGroups,
        },
      ]
    : primaryMenus;

  const isGroupActive = (group) =>
    [group.link, ...(group.child || []).map((child) => child.childlink)]
      .filter(Boolean)
      .some(isLinkActive);

  useEffect(() => {
    const closeMoreMenu = (event) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
        setMoreOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMoreOpen(false);
    };

    document.addEventListener("mousedown", closeMoreMenu);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeMoreMenu);
      document.removeEventListener("keydown", closeOnEscape);
      clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const activeGroup = visibleMenus.slice(5).find((group) =>
      [group.link, ...(group.child || []).map((child) => child.childlink)]
        .filter(Boolean)
        .some(
          (link) =>
            pathname === `/${link}` || pathname.startsWith(`/${link}/`),
        ),
    );
    setOpenGroup(activeGroup?.title ?? null);
  }, [pathname, visibleMenus]);

  const openMoreMenu = () => {
    clearTimeout(closeTimerRef.current);
    setMoreOpen(true);
  };

  const scheduleMoreMenuClose = () => {
    clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setMoreOpen(false), 200);
  };

  const toggleMoreMenu = () => {
    clearTimeout(closeTimerRef.current);
    setMoreOpen((open) => !open);
  };

  const closeMoreMenu = () => {
    clearTimeout(closeTimerRef.current);
    setMoreOpen(false);
    setOpenGroup(null);
  };

  const toggleGroup = (groupTitle) => {
    setOpenGroup((current) => (current === groupTitle ? null : groupTitle));
  };

  return (
    <nav
      className="main-menu horizontal-main-menu"
      aria-label={t("mainHeader.Primary navigation")}
    >
      <ul>
        {headerMenus.map((item) => {
          const isMore = item.title === "More";

          return (
            <li
              key={t(`mainHeader.${item.title}`, { defaultValue: item.title })}
              ref={isMore ? moreMenuRef : undefined}
              onMouseEnter={isMore ? openMoreMenu : undefined}
              onMouseLeave={isMore ? scheduleMoreMenuClose : undefined}
              className={`${item.child ? "menu-item-has-children" : ""} ${
                isMore
                  ? `more-menu ${moreOpen ? "more-menu-open" : ""}`
                  : ""
              } ${isMenuActive(item) ? "menu-item-active" : ""}`}
            >
              {!item.child && !item.megamenu && (
                <NavLink to={item.link}>
                  <div className="flex flex-1 items-center space-x-[6px] rtl:space-x-reverse">
                    <span className="icon-box">
                      <Icon icon={item.icon} />
                    </span>
                    <div className="text-box">{t(`mainHeader.${item.title}`, { defaultValue: item.title })}</div>
                  </div>
                </NavLink>
              )}

              {item.child && (
                <button
                  type="button"
                  className="horizontal-menu-trigger"
                  onClick={isMore ? toggleMoreMenu : undefined}
                  aria-expanded={isMore ? moreOpen : undefined}
                  aria-haspopup={isMore ? "menu" : undefined}
                  aria-controls={isMore ? "horizontal-more-menu" : undefined}
                  aria-label={t("mainHeader.menuLabel", { name: t(`mainHeader.${item.title}`, { defaultValue: item.title }) })}
                >
                  <div className="flex flex-1 items-center space-x-[6px] rtl:space-x-reverse">
                    <span className="icon-box">
                      <Icon icon={item.icon} />
                    </span>
                    <div className="text-box">{t(`mainHeader.${item.title}`, { defaultValue: item.title })}</div>
                  </div>
                  <div className="relative top-1 flex-none text-sm leading-[1] ltr:ml-3 rtl:mr-3">
                    <Icon
                      icon="heroicons-outline:chevron-down"
                      className={`transition-transform duration-200 ${
                        isMore && moreOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>
              )}

              {item.child && isMore && (
                <ul
                  className="sub-menu more-menu-accordion scrollbar-thin"
                  id="horizontal-more-menu"
                  aria-hidden={!moreOpen}
                >
                  {item.groups.map((group) => {
                    const groupOpen = openGroup === group.title;
                    const groupActive = isGroupActive(group);
                    const groupLinks = group.child?.length
                      ? group.child
                      : group.link
                        ? [
                            {
                              childtitle: group.title,
                              childlink: group.link,
                              childicon: group.icon,
                            },
                          ]
                        : [];
                    const panelId = `more-menu-${group.title
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")}`;

                    return (
                      <li
                        className={`more-menu-group ${
                          groupOpen ? "more-menu-group-open" : ""
                        } ${groupActive ? "more-menu-group-active" : ""}`}
                        key={t(`mainHeader.${group.title}`, { defaultValue: group.title })}
                      >
                        <button
                          type="button"
                          className="more-menu-title"
                          onClick={() => toggleGroup(group.title)}
                          aria-expanded={groupOpen}
                          aria-controls={panelId}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <Icon icon={group.icon} className="shrink-0 text-lg" />
                            <span className="truncate">{t(`mainHeader.${group.title}`, { defaultValue: group.title })}</span>
                          </span>
                          <Icon
                            icon="heroicons-outline:chevron-down"
                            className={`shrink-0 text-base transition-transform duration-200 ${
                              groupOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {groupOpen && (
                          <div className="more-menu-links" id={panelId}>
                            {groupLinks.map((childitem) => (
                              <NavLink
                                key={`${t(`mainHeader.${group.title}`, { defaultValue: group.title })}-${t(`mainHeader.${childitem.childtitle}`, { defaultValue: childitem.childtitle })}`}
                                to={childitem.childlink}
                                onClick={closeMoreMenu}
                              >
                                <Icon
                                  icon={childitem.childicon}
                                  className="shrink-0 text-base"
                                />
                                <span>{t(`mainHeader.${childitem.childtitle}`, { defaultValue: childitem.childtitle })}</span>
                              </NavLink>
                            ))}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              {item.child && !isMore && (
                <ul className="sub-menu">
                  {item.child.map((childitem) => (
                    <li key={t(`mainHeader.${childitem.childtitle}`, { defaultValue: childitem.childtitle })}>
                      <NavLink to={childitem.childlink}>
                        <div className="flex items-start space-x-2 rtl:space-x-reverse">
                          <Icon
                            icon={childitem.childicon}
                            className="text-base leading-[1]"
                          />
                          <span className="leading-[1]">
                            {t(`mainHeader.${childitem.childtitle}`, { defaultValue: childitem.childtitle })}
                          </span>
                        </div>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default HorizentalMenu;