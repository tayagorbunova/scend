import { useGuardedLinkClicks } from "@/lib/leave-guard/leave-guard";
import { Logo } from "@/ui/logo";
import { AppNav } from "./app-nav";

export function AppRail() {
  const handleClickCapture = useGuardedLinkClicks();

  return (
    <header className="app-rail" onClickCapture={handleClickCapture}>
      <Logo />
      <AppNav />
    </header>
  );
}
