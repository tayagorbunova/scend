type DocumentTitleProps = {
  children: string;
};

export function DocumentTitle({ children }: DocumentTitleProps) {
  return <title>{`${children} · Scend`}</title>;
}
