/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;

  /** @deprecated 遗留兼容：旧 .env 可能用 APP_URL 存 Supabase URL */
  readonly APP_URL?: string;
  /** @deprecated 遗留兼容：旧 .env 可能用 GEMINI_API_KEY 存 Supabase anon key */
  readonly GEMINI_API_KEY?: string;

  readonly VITE_REVENUECAT_IOS_API_KEY?: string;
  readonly VITE_REVENUECAT_ANDROID_API_KEY?: string;
  readonly VITE_REVENUECAT_ENTITLEMENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
