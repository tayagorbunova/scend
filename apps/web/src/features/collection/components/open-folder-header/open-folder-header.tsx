"use client";

import type { Folder } from "@scend/contracts";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { useNavigate } from "@/lib/navigation/use-navigate";
import { usePageHref } from "@/lib/panel/use-panel";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import { deleteFolder } from "../../helpers/folders-api";
import { getEditFolderHref } from "../../helpers/get-folder-href";
import { FOLDER_TRANSITION, MAKING_TRANSITION } from "../folder-transition/folder-transition";
import { FolderHeader } from "../folder-header/folder-header";
import { SHELF_ATTRIBUTE } from "../shelf/shelf";

const DELETE_ERROR_MESSAGES = {
  FOLDER_NOT_FOUND: "This folder was already deleted.",
};
const DELETE_FAILED_MESSAGE = "Couldn't delete this folder. Please try again.";
const FIRST_REMAINING_ENVELOPE = `[${SHELF_ATTRIBUTE}] a:not([aria-current])`;

type OpenFolderHeaderProps = Pick<Folder, "id" | "name"> & {
  total: number;
};

export function OpenFolderHeader({ id, name, total }: OpenFolderHeaderProps) {
  const router = useRouter();
  const navigate = useNavigate();
  const pageHref = usePageHref();
  const [isAskingToDelete, setAskingToDelete] = useState(false);

  function handleDeleted() {
    document.querySelector<HTMLElement>(FIRST_REMAINING_ENVELOPE)?.focus();
    navigate(pageHref(COLLECTION_ROUTE), { transitionTypes: [FOLDER_TRANSITION] });
    router.refresh();
  }

  const removal = useMutation({ mutationFn: () => deleteFolder(id), onSuccess: handleDeleted });
  let question: string | undefined;

  if (removal.isError) {
    question = getApiErrorMessage(removal.error, DELETE_ERROR_MESSAGES, DELETE_FAILED_MESSAGE);
  } else if (isAskingToDelete) {
    question = `Delete “${name}”? Its stamps stay in your collection.`;
  }

  function keepFolder() {
    removal.reset();
    setAskingToDelete(false);
  }

  const actions = isAskingToDelete ? (
    <>
      <Button
        key="first"
        variant="quiet-danger"
        isPending={removal.isPending}
        onPress={() => removal.mutate()}
      >
        Delete
      </Button>
      <Button key="second" variant="quiet" isDisabled={removal.isPending} onPress={keepFolder}>
        Keep
      </Button>
    </>
  ) : (
    <>
      <ButtonLink
        key="first"
        variant="quiet"
        href={pageHref(getEditFolderHref(id))}
        transitionTypes={[MAKING_TRANSITION]}
      >
        Edit
      </ButtonLink>
      <Button key="second" variant="quiet" onPress={() => setAskingToDelete(true)}>
        Delete
      </Button>
    </>
  );

  return <FolderHeader title={name} total={total} question={question} actions={actions} />;
}
