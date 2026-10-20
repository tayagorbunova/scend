"use client";

import { StampLoadError } from "@/features/editor";

type ErrorPageProps = {
  retry: () => void;
};

export default function ErrorPage({ retry }: ErrorPageProps) {
  return <StampLoadError retry={retry} />;
}
