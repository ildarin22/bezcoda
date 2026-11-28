export const config = {
  modelEnabled: process.env.MODEL_ENABLED === "true",
  modelProvider: process.env.MODEL_PROVIDER || "deepseek",
  modelApiKey: process.env.MODEL_API_KEY || "",
  modelBaseUrl: process.env.MODEL_BASE_URL || "",
  photoEnabled: process.env.PHOTO_ENABLED === "true",
  databaseUrl: process.env.DATABASE_URL || "",
  sessionSecret: process.env.SESSION_SECRET || "",
};
