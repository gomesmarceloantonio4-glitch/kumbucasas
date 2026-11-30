import { onRequestOptions as __api_gemini_ts_onRequestOptions } from "C:\\Users\\MEDIA\\Downloads\\kumbucasa---plataforma-imobiliária-de-angola (3)\\functions\\api\\gemini.ts"
import { onRequestPost as __api_gemini_ts_onRequestPost } from "C:\\Users\\MEDIA\\Downloads\\kumbucasa---plataforma-imobiliária-de-angola (3)\\functions\\api\\gemini.ts"
import { onRequestGet as __api_health_ts_onRequestGet } from "C:\\Users\\MEDIA\\Downloads\\kumbucasa---plataforma-imobiliária-de-angola (3)\\functions\\api\\health.ts"

export const routes = [
    {
      routePath: "/api/gemini",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_gemini_ts_onRequestOptions],
    },
  {
      routePath: "/api/gemini",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_gemini_ts_onRequestPost],
    },
  {
      routePath: "/api/health",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_health_ts_onRequestGet],
    },
  ]