import { getInitials } from "./get-initials";
import styles from "./avatar.module.css";

type AvatarProps = {
  name: string;
};

export default function Avatar({ name }: AvatarProps) {
  return (
    <span className={styles.avatar} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
}
