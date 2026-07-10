// ─────────────────────────────────────────────────────────────────────────────
// Central config for the external Softclub Todo REST API.
// Kept in one place so every server module points at the same base URLs.
//   Swagger: https://to-dos-api.softclub.tj/swagger/v1/swagger.json
// ─────────────────────────────────────────────────────────────────────────────
export const api = "https://to-dos-api.softclub.tj/api/to-dos"; // REST base for todos
export const url = "https://to-dos-api.softclub.tj/images"; // where uploaded images are served
export const PAGE_SIZE = 100; // we pull one big page; the API is paginated (PageNumber/PageSize)
