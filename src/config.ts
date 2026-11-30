export const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxTasnnob1UNbAUf9OA7SLkFza0vEovIdWZBLD4zlTPZuDTp7-wWaVHsVHhIGgNFPNu/exec";
export const OFFICE_QR_CODE = "DAPEN-BPDMM-KANTOR-2026";
export const NAMA_INSTANSI = "Absensi DAPEN BPDMM";
export const BATAS_JAM_MASUK = "08:00";
export const ADMIN_PIN = "123456";

export const STORAGE_KEYS = {
  EMPLOYEE: "dapen_bpdmm_employee_v1",
  HISTORY: "dapen_bpdmm_attendance_history_v1",
  CONFIG_OVERRIDES: "dapen_bpdmm_config_overrides_v1",
} as const;

export interface AppRuntimeConfig {
  scriptUrl: string;
  officeQrCode: string;
  namaInstansi: string;
  batasJamMasuk: string;
  adminPin: string;
  isScriptConfigured: boolean;
  hasOverrides: boolean;
}

export interface ConfigOverrides {
  scriptUrl?: string;
  officeQrCode?: string;
  batasJamMasuk?: string;
}

export function getActiveConfig(): AppRuntimeConfig {
  let overrides: ConfigOverrides = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONFIG_OVERRIDES);
    if (raw) {
      overrides = JSON.parse(raw) as ConfigOverrides;
    }
  } catch {
    overrides = {};
  }

  const scriptUrl = (overrides.scriptUrl ?? SCRIPT_URL).trim();
  const officeQrCode = (overrides.officeQrCode ?? OFFICE_QR_CODE).trim() || OFFICE_QR_CODE;
  const batasJamMasuk = (overrides.batasJamMasuk ?? BATAS_JAM_MASUK).trim() || BATAS_JAM_MASUK;

  return {
    scriptUrl,
    officeQrCode,
    namaInstansi: NAMA_INSTANSI,
    batasJamMasuk,
    adminPin: ADMIN_PIN,
    isScriptConfigured:
      Boolean(scriptUrl) && scriptUrl !== "TEMPEL_URL_WEB_APP_APPS_SCRIPT_DISINI",
    hasOverrides: Boolean(
      overrides.scriptUrl || overrides.officeQrCode || overrides.batasJamMasuk
    ),
  };
}

export function saveConfigOverrides(overrides: ConfigOverrides): AppRuntimeConfig {
  const clean: ConfigOverrides = {};
  if (overrides.scriptUrl && overrides.scriptUrl.trim() !== SCRIPT_URL) {
    clean.scriptUrl = overrides.scriptUrl.trim();
  }
  if (overrides.officeQrCode && overrides.officeQrCode.trim() !== OFFICE_QR_CODE) {
    clean.officeQrCode = overrides.officeQrCode.trim();
  }
  if (overrides.batasJamMasuk && overrides.batasJamMasuk.trim() !== BATAS_JAM_MASUK) {
    clean.batasJamMasuk = overrides.batasJamMasuk.trim();
  }

  if (Object.keys(clean).length === 0) {
    localStorage.removeItem(STORAGE_KEYS.CONFIG_OVERRIDES);
  } else {
    localStorage.setItem(STORAGE_KEYS.CONFIG_OVERRIDES, JSON.stringify(clean));
  }

  return getActiveConfig();
}

export function resetConfigOverrides(): AppRuntimeConfig {
  localStorage.removeItem(STORAGE_KEYS.CONFIG_OVERRIDES);
  return getActiveConfig();
}
