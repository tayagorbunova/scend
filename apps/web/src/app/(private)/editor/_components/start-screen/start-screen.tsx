"use client";

import { useState, type SubmitEvent } from "react";
import { MAX_SEARCH_QUERY_LENGTH, MIN_SEARCH_QUERY_LENGTH, type Fragrance } from "@scend/contracts";
import { fraunces } from "@/styles/fonts";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { TextField } from "@/ui/text-field";
import { FragranceResults, PrivateFragranceForm } from "./components";
import { useFragranceSearch, type FragranceSearchState } from "./hooks";
import styles from "./start-screen.module.css";

type StartScreenProps = {
  onChoose: (fragrance: Fragrance) => void;
};

function validateQuery(query: string) {
  if (query !== "" && query.trim().length < MIN_SEARCH_QUERY_LENGTH) {
    return `Enter at least ${MIN_SEARCH_QUERY_LENGTH} characters.`;
  }

  return null;
}

function getStatusMessage(searchState: FragranceSearchState) {
  if (searchState.status === "searching") {
    return "Searching…";
  }

  if (searchState.status !== "done") {
    return "";
  }

  const count = searchState.fragrances.length;

  if (count === 0) {
    return "No perfumes found";
  }

  if (count === 1) {
    return "1 perfume found";
  }

  return `${count} perfumes found`;
}

export default function StartScreen({ onChoose }: StartScreenProps) {
  const { searchState, search } = useFragranceSearch();

  const [isFormOpen, setIsFormOpen] = useState(false);

  const hasSearched = searchState.status === "done";
  const fragrances = searchState.status === "done" ? searchState.fragrances : [];

  function handleSearchSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = String(new FormData(event.currentTarget).get("query") ?? "");

    void search(query);
  }

  return (
    <main className={styles.page}>
      <h1 className={fraunces.className}>Create a stamp</h1>
      <form role="search" className={styles.search} onSubmit={handleSearchSubmit}>
        <TextField
          label="Perfume"
          name="query"
          description="Brand and name, for example Tom Ford Oud Wood"
          maxLength={MAX_SEARCH_QUERY_LENGTH}
          validate={validateQuery}
          isRequired
        />
        <Button type="submit" isPending={searchState.status === "searching"}>
          Search
        </Button>
      </form>
      <Message kind="status">{getStatusMessage(searchState)}</Message>
      {searchState.status === "error" && <Message kind="alert">{searchState.message}</Message>}
      {fragrances.length > 0 && <FragranceResults fragrances={fragrances} onChoose={onChoose} />}
      {hasSearched && !isFormOpen && (
        <Button variant="link" onPress={() => setIsFormOpen(true)}>
          Not in the list? Add it yourself
        </Button>
      )}
      {isFormOpen && <PrivateFragranceForm onAdd={onChoose} />}
    </main>
  );
}
