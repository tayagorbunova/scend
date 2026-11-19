"use client";

import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { PageTitle } from "@/components/page-title/page-title";
import styles from "./error.module.css";

type ErrorPageProps = {
  retry: () => void;
};

export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <main className={styles.page}>
      <PageTitle>Something went wrong</PageTitle>
      <Message kind="alert">Something went wrong. Please try again.</Message>
      <Button onPress={retry}>Try again</Button>
    </main>
  );
}
