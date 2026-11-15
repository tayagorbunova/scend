import { Navigate, Outlet, Route, Routes } from "react-router";
import { AccountPage } from "@/features/account";
import { LoginPage } from "@/features/auth";
import { CreateStampLink } from "@/features/collection";
import { EditorPanel, NewStampPage } from "@/features/editor";
import { HistoryPage } from "@/features/wear-log/history-page";
import { LabIndex } from "@/lab/lab-index";
import { LabRoute } from "@/lab/lab-route";
import {
  ACCOUNT_ROUTE,
  COLLECTION_ROUTE,
  EDITOR_ROUTE,
  FRAGRANCE_ROUTE,
  HISTORY_ROUTE,
  LAB_ROUTE,
  LOGIN_ROUTE,
} from "@/lib/routes";
import { CollectionRoute } from "./collection-route";
import { ExistingStampRoute } from "./existing-stamp-route";
import { FragranceCardRoute } from "./fragrance-card-route";
import { FragranceWearRoute } from "./fragrance-wear-route";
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
        <Route
          path={LAB_ROUTE}
          element={
            <Titled title="Lab">
              <LabIndex />
            </Titled>
          }
        />
        <Route path={`${LAB_ROUTE}/:id`} element={<LabRoute />} />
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
              element={
                <EditorPanel>
                  <Outlet />
                </EditorPanel>
              }
            >
              <Route path={EDITOR_ROUTE}>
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
              <Route path={`${FRAGRANCE_ROUTE}/:id/log?`} element={<FragranceCardRoute />} />
              <Route path={`${FRAGRANCE_ROUTE}/:id/log/new`} element={<FragranceWearRoute />} />
              <Route path={`${FRAGRANCE_ROUTE}/:id/log/:wearId`} element={<FragranceWearRoute />} />
            </Route>
          </Route>
          <Route
            path={`${HISTORY_ROUTE}/*`}
            element={
              <Titled title="Scend of the day">
                <HistoryPage />
              </Titled>
            }
          />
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
