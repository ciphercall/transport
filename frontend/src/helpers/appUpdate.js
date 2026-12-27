import Swal from "sweetalert2";

export async function confirmAppUpdate(t) {
  if (!import.meta.env.PROD) return false;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  let latest;
  try {
    const response = await fetch(
      `${import.meta.env.BASE_URL}version.json?check=${Date.now()}`,
      { cache: "no-store", signal: controller.signal },
    );
    if (!response.ok) throw new Error("Version check failed");
    latest = await response.json();
  } catch {
    // A failed update check must not prevent refreshing application data.
    return false;
  } finally {
    clearTimeout(timeout);
  }

  const latestBuild = Number(latest?.build);
  if (
    !Number.isFinite(latestBuild) ||
    latestBuild <= Number(import.meta.env.VITE_APP_BUILD)
  ) {
    return false;
  }

  const result = await Swal.fire({
    title: t("mainHeader.New app version available"),
    text: t("mainHeader.Reload to update?"),
    icon: "info",
    showCancelButton: true,
    confirmButtonText: t("mainHeader.Reload now"),
    cancelButtonText: t("mainHeader.Later"),
    allowOutsideClick: false,
    customClass: { container: "app-update-prompt" },
    didOpen: () => {
      // The mobile drawer uses z-index 9999.
      Swal.getContainer().style.zIndex = "20000";
    },
  });
  return result.isConfirmed;
}
