export const LOGIN_ROUTE = "/login";
export const COLLECTION_ROUTE = "/collection";
export const ACCOUNT_ROUTE = "/account";
export const EDITOR_ROUTE = "/editor";
export const LAB_ROUTE = "/lab";
export const FRAGRANCE_ROUTE = "/fragrance";

export const fragrancePath = (id: string) => `${FRAGRANCE_ROUTE}/${id}`;
export const fragranceLogPath = (id: string) => `${fragrancePath(id)}/log`;
export const HISTORY_ROUTE = "/history";
