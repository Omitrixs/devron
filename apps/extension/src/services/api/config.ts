export {};

declare global {
  interface ImportMetaEnv {
    readonly WXT_API_BASE_URL: string | undefined;
  }
}

export interface ApiConfig {
  readonly baseUrl: string | undefined;
}

export const apiConfig: ApiConfig = {
  baseUrl: import.meta.env.WXT_API_BASE_URL,
};
