import type { ComponentType, ReactNode } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router";
import EditFolder from "@/app/(private)/collection/folders/[id]/edit/page";
import FolderNotFound from "@/app/(private)/collection/folders/[id]/not-found";
import Folder from "@/app/(private)/collection/folders/[id]/page";
import Account from "@/app/(private)/account/page";
import Drafts from "@/app/(private)/collection/drafts/page";
import NewFolder from "@/app/(private)/collection/folders/new/page";
import CollectionLayout from "@/app/(private)/collection/layout";
import Collection from "@/app/(private)/collection/page";
import HistoryLayout from "@/app/(private)/history/layout";
import History from "@/app/(private)/history/page";
import PrivateLayout from "@/app/(private)/layout";
import RootLayout from "@/app/layout";
import Login from "@/app/login/page";
import { ServerBoundary } from "@/fake-server/server-boundary";
import { LabIndex } from "@/lab/lab-index";
import { LAB_ROUTE, LabRoute } from "@/lab/lab-route";
import {
  ACCOUNT_ROUTE,
  COLLECTION_ROUTE,
  DRAFTS_ROUTE,
  FOLDERS_ROUTE,
  HISTORY_ROUTE,
  LOGIN_ROUTE,
  NEW_FOLDER_ROUTE,
} from "@/lib/routes";

function withOutlet(Layout: ComponentType<{ children: ReactNode }>) {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={withOutlet(RootLayout)}>
        <Route index element={<Navigate to={COLLECTION_ROUTE} replace />} />
        <Route path={LOGIN_ROUTE} element={<Login />} />
        <Route path={LAB_ROUTE} element={<LabIndex />} />
        <Route path={`${LAB_ROUTE}/:id`} element={<LabRoute />} />
        <Route element={withOutlet(PrivateLayout)}>
          <Route element={withOutlet(CollectionLayout)}>
            <Route path={COLLECTION_ROUTE} element={<Collection />} />
            <Route path={DRAFTS_ROUTE} element={<Drafts />} />
            <Route path={NEW_FOLDER_ROUTE} element={<NewFolder />} />
            <Route
              path={`${FOLDERS_ROUTE}/:id`}
              element={
                <ServerBoundary notFound={<FolderNotFound />}>
                  <Outlet />
                </ServerBoundary>
              }
            >
              <Route index element={<Folder />} />
              <Route path="edit" element={<EditFolder />} />
            </Route>
          </Route>
          <Route element={withOutlet(HistoryLayout)}>
            <Route path={HISTORY_ROUTE} element={<History />} />
          </Route>
          <Route path={ACCOUNT_ROUTE} element={<Account />} />
        </Route>
        <Route path="*" element={<Navigate to={COLLECTION_ROUTE} replace />} />
      </Route>
    </Routes>
  );
}
