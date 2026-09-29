import type { SessionUser } from "@/lib/get-session-user";
import { AccentRing } from "@/ui/accent-ring";
import { Avatar } from "@/ui/avatar";
import { GuardedLink } from "../leave-guard";
import styles from "./profile-link.module.css";

type ProfileLinkProps = Pick<SessionUser, "name">;

export default function ProfileLink({ name }: ProfileLinkProps) {
  return (
    <GuardedLink href="/account" className={styles.profileLink}>
      <Avatar name={name} />
      <span className={styles.name}>{name}</span>
      <AccentRing />
    </GuardedLink>
  );
}
