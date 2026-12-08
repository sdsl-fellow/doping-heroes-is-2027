// This repository must never reuse the production game's endpoint or storage keys.
export const APP_ID = 'doping-heroes-is-2027';
export const APP_VERSION = 'v0.1';
const configured = (import.meta as ImportMeta & {env: Record<string,string>}).env?.VITE_CLOUD_API_URL?.trim() || '';
export const CLOUD_ENDPOINT = configured;
export const DEMO_MODE = !configured;
export const SAVE_KEY = `${APP_ID}:${DEMO_MODE?'demo':'cloud'}:save:v1`;
export const SESSION_KEY = `${APP_ID}:${DEMO_MODE?'demo':'cloud'}:auth:v1`;
