export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000");

export const SITE_NAME = "MP LEAD";
export const SITE_LONG_NAME = "Legislative Exposure & Administrative Development Fellowship";
