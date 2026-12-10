import type { ComponentType } from "react";
import { Link, useParams } from "react-router";
import { DocumentTitle } from "@/components/document-title/document-title";
import "./lab.css";

export const LAB_ROUTE = "/lab";

const pages = import.meta.glob<{ default: ComponentType }>("./*/page.tsx", { eager: true });

export function LabRoute() {
  const { id = "" } = useParams();
  const Page = pages[`./${id}/page.tsx`]?.default;

  if (!Page) {
    return (
      <main className="lab-index" data-lab-chrome>
        <DocumentTitle>Lab</DocumentTitle>
        <p>No lab page for "{id}".</p>
        <Link to={LAB_ROUTE}>Back to the lab</Link>
      </main>
    );
  }

  return (
    <>
      <DocumentTitle>{`Lab: ${id}`}</DocumentTitle>
      <Page />
    </>
  );
}
