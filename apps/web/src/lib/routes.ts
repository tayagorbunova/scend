export const LOGIN_ROUTE = "/login";
export const COLLECTION_ROUTE = "/collection";
export const DRAFTS_ROUTE = "/collection/drafts";
export const FOLDERS_ROUTE = "/collection/folders";
export const NEW_FOLDER_ROUTE = "/collection/folders/new";
export const ACCOUNT_ROUTE = "/account";
export const EDITOR_ROUTE = "/editor";
const FRAGRANCE_ROUTE = "/fragrance";
export const HISTORY_ROUTE = "/history";

export const fragrancePath = (id: string) => `${FRAGRANCE_ROUTE}/${id}`;
export const fragranceLogPath = (id: string) => `${fragrancePath(id)}/log`;
export const fragranceNewWearPath = (id: string) => `${fragranceLogPath(id)}/new`;
export const fragranceWearPath = (id: string, wearId: string) =>
  `${fragranceLogPath(id)}/${wearId}`;
