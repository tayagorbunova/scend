"use client";

import type { DiaryEntryList, Stamp } from "@scend/contracts";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef, useState, type PropsWithChildren, type Ref } from "react";
import { Button as AriaButton, Link as AriaLink, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { requestFromBrowser } from "@/lib/api/request-from-browser";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { Button } from "@/ui/button";
import { BinIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { ConfirmPopover } from "@/ui/popover";
import { renderNextLink } from "@/ui/next-link";
import { TooltipTrigger } from "@/ui/tooltip";
import { deleteStamp } from "@/features/editor/saving/stamps-api";
import styles from "./card-keys.module.css";

type PaperKeyProps = PropsWithChildren<
  Pick<AriaButtonProps, "isDisabled" | "onPress"> & {
    ref?: Ref<HTMLButtonElement>;
    label: string;
    tone?: "danger";
  }
>;

export function PaperKey({ ref, label, tone, children, ...props }: PaperKeyProps) {
  return (
    <TooltipTrigger label={label} placement="bottom">
      <AriaButton {...props} ref={ref} aria-label={label} className={styles.key} data-tone={tone}>
        <span className={styles.icon}>{children}</span>
      </AriaButton>
    </TooltipTrigger>
  );
}

type PaperKeyLinkProps = PropsWithChildren<{ href: string; label: string }>;

export function PaperKeyLink({ href, label, children }: PaperKeyLinkProps) {
  return (
    <TooltipTrigger label={label} placement="bottom">
      <AriaLink href={href} aria-label={label} className={styles.key} render={renderNextLink}>
        <span className={styles.icon}>{children}</span>
      </AriaLink>
    </TooltipTrigger>
  );
}

function getDiaryLossWarning(entryCount: number | undefined) {
  if (!entryCount) {
    return null;
  }

  return entryCount === 1
    ? "This also deletes its diary entry."
    : `This also deletes its ${entryCount} diary entries.`;
}

export function DeleteStampKey({ id }: { id: Stamp["id"] }) {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const entries = useQuery({
    queryKey: ["diary-entries", id],
    queryFn: () => requestFromBrowser<DiaryEntryList>(`/stamps/${encodeURIComponent(id)}/diary-entries`),
    enabled: isConfirming,
  });
  const deletion = useMutation({
    mutationFn: () => deleteStamp(id),
    onSuccess: () => {
      router.push(COLLECTION_ROUTE);
      router.refresh();
    },
  });
  const isDeleting = deletion.isPending || deletion.isSuccess;
  const lossWarning = getDiaryLossWarning(entries.data?.items.length);

  function askToConfirm() {
    deletion.reset();
    setIsConfirming(true);
  }

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen && !isDeleting) {
      setIsConfirming(false);
    }
  }

  return (
    <>
      <PaperKey ref={buttonRef} label="Delete stamp" tone="danger" isDisabled={isDeleting} onPress={askToConfirm}>
        <BinIcon />
      </PaperKey>
      <ConfirmPopover
        triggerRef={buttonRef}
        isOpen={isConfirming}
        title="Delete this stamp?"
        placement="bottom end"
        actions={
          <>
            <Button variant="secondary" isDisabled={isDeleting} onPress={() => setIsConfirming(false)}>
              Cancel
            </Button>
            <Button isPending={isDeleting} onPress={() => deletion.mutate()}>
              Delete
            </Button>
          </>
        }
        onOpenChange={handleOpenChange}
      >
        {lossWarning && <p>{lossWarning}</p>}
        <p>This can&apos;t be undone.</p>
        {deletion.isError && <Message kind="alert">Could not delete this stamp. Please try again.</Message>}
      </ConfirmPopover>
    </>
  );
}
