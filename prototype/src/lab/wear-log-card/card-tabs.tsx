import { Suspense } from "react";
import { Link, SelectionIndicator, Tab, TabList, TabPanel, Tabs, type Key } from "react-aria-components";
import type { Stamp } from "@scend/contracts";
import { renderNextLink } from "@/ui/next-link";
import { ScendDiary } from "@/features/diary/scend-diary";
import { History } from "@/features/wear-log/history";
import { groupByDay, useStampsById, useWearLog } from "@/features/wear-log/shared";
import type { Wear } from "@/features/wear-log/wear";
import { usePathname, useRouter } from "next/navigation";
import { fragranceLogPath, fragrancePath } from "@/lib/routes";
import "@/features/wear-log/wear-log.css";
import "./card-tabs.css";

type CardTabsProps = {
  stamp: Pick<Stamp, "id" | "fragrance">;
};

const STAMP_WIDTH_REM = 6;
const LAYER_SPREAD = 0.15;

function LogPrompt({ stampId }: { stampId: string }) {
  return (
    <p className="card-wears__prompt">
      Wearing it today?{" "}
      <Link className="card-wears__track" href={`${fragranceLogPath(stampId)}/new`} render={renderNextLink}>
        Log it
      </Link>
    </p>
  );
}

// An empty ticket for today at the top of the log: the stub carries today's date, the body asks.
function TodayTicket({ stampId }: { stampId: string }) {
  const today = new Date();

  return (
    <div className="wl-pm__wear tk card-today">
      <span className="tk-paper" aria-hidden="true" />
      <span className="wl-pm__body">
        <LogPrompt stampId={stampId} />
      </span>
      <span className="tk-edge" aria-hidden="true">
        <span className="tk-date">
          <span className="tk-date__day">{today.getDate()}</span>
          <span className="tk-date__month">{today.toLocaleDateString("en-GB", { month: "short" })}</span>
        </span>
      </span>
    </div>
  );
}

function WearLogTab({ stamp }: CardTabsProps) {
  const { byId } = useStampsById();
  const log = useWearLog();
  const router = useRouter();
  const days = groupByDay(log.wears.filter((wear) => wear.stampIds.includes(stamp.id)));

  function startEditing(wear: Wear) {
    router.push(`${fragranceLogPath(stamp.id)}/${wear.id}`);
  }

  return (
    <div className="card-wears">
      <TodayTicket stampId={stamp.id} />
      {/* The wears API has no per-stamp filter, so this filters the loaded pages; older ones load as you scroll, as on History. */}
      <History
        log={{ ...log, days, startEditing }}
        byId={byId}
        stampWidth={STAMP_WIDTH_REM}
        spread={LAYER_SPREAD}
        cardStampId={stamp.id}
      />
    </div>
  );
}

const LOG_TAB = "wear-log";

const TABS = [
  { id: "diary", label: "Diary" },
  { id: LOG_TAB, label: "Log" },
];

// The open tab lives in the address, so the wear form can close back to the log.
export function CardTabs({ stamp }: CardTabsProps) {
  const router = useRouter();
  const selected = usePathname() === fragranceLogPath(stamp.id) ? LOG_TAB : "diary";

  function handleSelectionChange(key: Key) {
    router.replace(key === LOG_TAB ? fragranceLogPath(stamp.id) : fragrancePath(stamp.id));
  }

  return (
    <Tabs className="card-tabs" selectedKey={selected} onSelectionChange={handleSelectionChange}>
      <TabList className="card-tabs__list" aria-label="Fragrance sections">
        {TABS.map((tab) => (
          <Tab key={tab.id} id={tab.id} className="card-tabs__tab">
            <SelectionIndicator className="card-tabs__sheet" />
            <span className="card-tabs__label">{tab.label}</span>
          </Tab>
        ))}
      </TabList>
      <TabPanel id="diary" className="card-tabs__panel">
        <ScendDiary stamp={stamp} />
      </TabPanel>
      <TabPanel id={LOG_TAB} className="card-tabs__panel">
        <Suspense fallback={null}>
          <WearLogTab stamp={stamp} />
        </Suspense>
      </TabPanel>
    </Tabs>
  );
}
