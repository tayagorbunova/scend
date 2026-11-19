type PageTitleProps = {
  children: string;
};

export function PageTitle({ children }: PageTitleProps) {
  return <title>{`${children} · Scend`}</title>;
}
