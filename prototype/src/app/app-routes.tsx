import { Navigate, Outlet, Route, Routes } from "react-router";
import { AccountPage } from "@/features/account";
import { LoginPage } from "@/features/auth";
import { CreateStampLink } from "@/features/collection";
import { EditorPanel, NewStampPage } from "@/features/editor";
import { ACCOUNT_ROUTE, COLLECTION_ROUTE, EDITOR_ROUTE, LOGIN_ROUTE } from "@/lib/routes";
import { CollectionRoute } from "./collection-route";
import { ExistingStampRoute } from "./existing-stamp-route";
import { PrivateLayout } from "./private-layout";
import { RootLayout } from "./root-layout";
import { Titled } from "./titled";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<Navigate to={COLLECTION_ROUTE} replace />} />
        <Route
          path={LOGIN_ROUTE}
          element={
            <Titled title="Sign in">
              <LoginPage />
            </Titled>
          }
        />
        <Route element={<PrivateLayout />}>
          <Route element={<CollectionRoute />}>
            <Route
              path={COLLECTION_ROUTE}
              element={
                <Titled title="Your collection">
                  <CreateStampLink />
                </Titled>
              }
            />
            <Route
              path={EDITOR_ROUTE}
              element={
                <EditorPanel>
                  <Outlet />
                </EditorPanel>
              }
            >
              <Route
                index
                element={
                  <Titled title="Create a Scend">
                    <NewStampPage />
                  </Titled>
                }
              />
              <Route path=":id" element={<ExistingStampRoute />} />
            </Route>
          </Route>
          <Route
            path={ACCOUNT_ROUTE}
            element={
              <Titled title="Account">
                <AccountPage />
              </Titled>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to={COLLECTION_ROUTE} replace />} />
      </Route>
    </Routes>
  );
}
