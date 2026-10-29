import type { ComponentType } from "react";
import { Link, useParams } from "react-router";
import { useDocumentTitle } from "@/lib/use-document-title";
import { LAB_ROUTE } from "@/lib/routes";
import "./lab.css";

const pages = import.meta.glob<{ default: ComponentType }>("./*/page.tsx", { eager: true });

export function LabRoute() {
  const { id = "" } = useParams();
  const Page = pages[`./${id}/page.tsx`]?.default;

  useDocumentTitle(`Lab: ${id}`);

  if (!Page) {
    return (
      <main className="lab-index" data-lab-chrome>
        <p>No lab page for "{id}".</p>
        <Link to={LAB_ROUTE}>Back to the lab</Link>
      </main>
    );
  }

  return <Page />;
}
