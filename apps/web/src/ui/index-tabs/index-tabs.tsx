"use client";

import type { ReactNode } from "react";
import { Tab, TabList, TabPanel, Tabs, type Key } from "react-aria-components";
import type { ListBoxOption } from "../list-box";
import styles from "./index-tabs.module.css";

export type IndexTabOption<Id extends string> = Pick<ListBoxOption, "label"> & {
  id: Id;
};

type IndexTabsProps<Id extends string> = {
  label: string;
  options: IndexTabOption<Id>[];
  selectedId: Id;
  onSelect: (id: Id) => void;
  children: (id: Id) => ReactNode;
};

export function IndexTabs<Id extends string>({
  label,
  options,
  selectedId,
  onSelect,
  children,
}: IndexTabsProps<Id>) {
  return (
    <Tabs
      className={styles.tabs}
      selectedKey={selectedId}
      onSelectionChange={(key: Key) => onSelect(key as Id)}
    >
      <TabList className={styles.list} aria-label={label}>
        {options.map((option) => (
          <Tab key={option.id} id={option.id} className={styles.tab}>
            <span className={styles.label}>{option.label}</span>
          </Tab>
        ))}
      </TabList>
      {options.map((option) => (
        <TabPanel key={option.id} id={option.id} className={styles.panel}>
          {children(option.id)}
        </TabPanel>
      ))}
    </Tabs>
  );
}
