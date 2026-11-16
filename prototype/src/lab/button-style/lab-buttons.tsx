import { useState, type PropsWithChildren, type ReactNode } from "react";
import { Button } from "react-aria-components";
import { Spinner } from "../../../../apps/web/src/ui/spinner";
import { TooltipTrigger } from "../../../../apps/web/src/ui/tooltip-trigger";

const FAKE_SAVE_MS = 1200;

type Kind = "primary" | "brand" | "secondary" | "text" | "quiet" | "danger";

type IconKind = "tertiary" | "brand" | "danger" | "ghost";

type LabButtonProps = PropsWithChildren<{
  kind: Kind;
  size?: "md" | "sm";
  isDisabled?: boolean;
  isPending?: boolean;
  onPress?: () => void;
}>;

export function LabButton({ kind, size = "md", isDisabled, isPending, onPress, children }: LabButtonProps) {
  return (
    <Button
      className={`bs-button bs-button--${kind} bs-button--${size}`}
      isDisabled={isDisabled}
      isPending={isPending}
      onPress={onPress}
    >
      <span className="bs-button__label">{children}</span>
      {isPending && (
        <span className="bs-button__spinner">
          <Spinner label="Saving" />
        </span>
      )}
    </Button>
  );
}

type LabIconButtonProps = {
  kind: IconKind;
  label: string;
  onPress?: () => void;
  children: ReactNode;
};

export function LabIconButton({ kind, label, onPress, children }: LabIconButtonProps) {
  return (
    <TooltipTrigger label={label} placement="bottom">
      <Button className={`bs-icon bs-icon--${kind}`} aria-label={label} onPress={onPress}>
        {children}
      </Button>
    </TooltipTrigger>
  );
}

export function useFakeSave() {
  const [isPending, setPending] = useState(false);

  function save() {
    setPending(true);
    setTimeout(() => setPending(false), FAKE_SAVE_MS);
  }

  return { isPending, save };
}
