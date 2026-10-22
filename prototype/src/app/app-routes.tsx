import { Route, Routes } from "react-router";
import { Button } from "@/ui/button";
import { Logo } from "@/ui/logo";
import { Message } from "@/ui/message";
import { RootLayout } from "./root-layout";
import { Titled } from "./titled";

function ScaffoldCheck() {
  return (
    <main style={{ display: "grid", gap: "1rem", padding: "2rem", justifyItems: "start" }}>
      <Logo />
      <Message kind="status">The prototype is running.</Message>
      <Button>Primary button</Button>
      <Button variant="secondary">Secondary button</Button>
    </main>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route
          path="*"
          element={
            <Titled title="Scaffold">
              <ScaffoldCheck />
            </Titled>
          }
        />
      </Route>
    </Routes>
  );
}
