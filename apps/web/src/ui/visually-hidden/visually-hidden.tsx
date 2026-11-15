import type { PropsWithChildren, Ref } from "react";
import styles from "./visually-hidden.module.css";

type VisuallyHiddenProps = PropsWithChildren<{
  id?: string;
  tabIndex?: -1;
}> &
  (
    | { elementType?: "span"; ref?: Ref<HTMLSpanElement>; role?: "status" }
    | { elementType: "h2"; ref?: Ref<HTMLHeadingElement> }
  );

export function VisuallyHidden(props: VisuallyHiddenProps) {
  if (props.elementType === "h2") {
    const { ref, id, tabIndex, children } = props;

    return (
      <h2 ref={ref} id={id} tabIndex={tabIndex} className={styles.hidden}>
        {children}
      </h2>
    );
  }

  const { ref, id, role, tabIndex, children } = props;

  return (
    <span ref={ref} id={id} role={role} tabIndex={tabIndex} className={styles.hidden}>
      {children}
    </span>
  );
}
