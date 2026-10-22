import { Navigate, Route, Routes } from "react-router";
import { AccountPage } from "@/features/account";
import { LoginPage } from "@/features/auth";
import { ACCOUNT_ROUTE, COLLECTION_ROUTE, LOGIN_ROUTE } from "@/lib/routes";
import { ButtonLink } from "@/ui/button-link";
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
          <Route
            path={COLLECTION_ROUTE}
            element={
              <Titled title="Your collection">
                <main style={{ padding: "2rem" }}>
                  <ButtonLink href={ACCOUNT_ROUTE}>Account</ButtonLink>
                </main>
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
