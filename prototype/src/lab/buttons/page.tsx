import { useState, type ComponentProps, type ReactNode } from "react";
import "../../../../apps/web/src/styles/globals.css";
import { Button } from "../../../../apps/web/src/ui/button";
import { ButtonLink } from "../../../../apps/web/src/ui/button-link";
import { ChoiceGroup } from "../../../../apps/web/src/ui/choice-group";
import type { ChoiceOption } from "../../../../apps/web/src/ui/choice-group/choice-group";
import { ColorButton } from "../../../../apps/web/src/ui/color-picker";
import { FileButton } from "../../../../apps/web/src/ui/file-button";
import { IconButton } from "../../../../apps/web/src/ui/icon-button";
import { IconButtonLink } from "../../../../apps/web/src/ui/icon-button-link";
import { IconChoiceGroup, type IconChoiceOption } from "../../../../apps/web/src/ui/icon-choice-group";
import {
  ArrowLeftIcon,
  BinIcon,
  BorderIcon,
  CaptionBorderIcon,
  CheckIcon,
  CloseIcon,
  LayersIcon,
  LineBorderIcon,
  NoBorderIcon,
  PencilIcon,
  PlusIcon,
} from "../../../../apps/web/src/ui/icons";
import { IndexTabs } from "../../../../apps/web/src/ui/index-tabs";
import { PageNav } from "../../../../apps/web/src/ui/page-nav";
import { TextLink } from "../../../../apps/web/src/ui/text-link";
import "./buttons.css";

const HERE = "/lab/buttons";

const BUTTONS: { variant: NonNullable<ComponentProps<typeof Button>["variant"]>; label: string }[] = [
  { variant: "primary", label: "Save stamp" },
  { variant: "secondary", label: "Try again" },
  { variant: "text", label: "Search again" },
  { variant: "quiet", label: "Cancel" },
  { variant: "quiet-accent", label: "Edit" },
  { variant: "quiet-danger", label: "Discard" },
];

const ICON_BUTTONS: {
  variant: NonNullable<ComponentProps<typeof IconButton>["variant"]>;
  label: string;
  icon: ReactNode;
}[] = [
  { variant: "tertiary", label: "Close", icon: <CloseIcon /> },
  { variant: "brand", label: "Save", icon: <CheckIcon /> },
  { variant: "danger", label: "Delete stamp", icon: <BinIcon /> },
  { variant: "ghost", label: "Layers", icon: <LayersIcon /> },
];

const WEATHER: ChoiceOption<string>[] = [
  { id: "sunny", label: "Sunny", emoji: "☀️", tint: "oklch(0.8906 0.1333 88.53)" },
  { id: "cloudy", label: "Cloudy", emoji: "☁️", tint: "oklch(0.9220 0.0132 251.56)" },
  { id: "rainy", label: "Rainy", emoji: "🌧️", tint: "oklch(0.8341 0.0625 247.85)" },
];

const BORDERS: IconChoiceOption<string>[] = [
  { id: "none", label: "None", icon: <NoBorderIcon /> },
  { id: "frame", label: "Frame", icon: <BorderIcon /> },
  { id: "caption", label: "Caption", icon: <CaptionBorderIcon /> },
  { id: "line", label: "Line", icon: <LineBorderIcon /> },
];

const NAV_PAGES = [
  { id: "collection", label: "Collection", href: HERE },
  { id: "log", label: "Log", href: HERE },
  { id: "diary", label: "Diary", href: HERE },
] as const;

function noop() {}

function Section({ title, source, children }: { title: string; source: string; children: ReactNode }) {
  return (
    <section className="lab-buttons__section">
      <header className="lab-buttons__heading">
        <h2>{title}</h2>
        <code>{source}</code>
      </header>
      {children}
    </section>
  );
}

function Cell({ note, children }: { note: string; children: ReactNode }) {
  return (
    <div className="lab-buttons__cell">
      <div className="lab-buttons__sample">{children}</div>
      <span className="lab-buttons__note">{note}</span>
    </div>
  );
}

function ToggleGroups() {
  const [weather, setWeather] = useState<string[]>(["sunny"]);
  const [border, setBorder] = useState("frame");
  const [tab, setTab] = useState("diary");

  function toggleWeather(id: string) {
    setWeather((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  return (
    <div className="lab-buttons__row">
      <Cell note="ChoiceGroup · weather, occasion">
        <ChoiceGroup label="Weather" options={WEATHER} selectedIds={weather} onToggle={toggleWeather} />
      </Cell>
      <Cell note="IconChoiceGroup · border type">
        <IconChoiceGroup label="Border" options={BORDERS} selectedId={border} onSelect={setBorder} />
      </Cell>
      <Cell note="IndexTabs · fragrance card">
        <IndexTabs
          label="Fragrance"
          options={[
            { id: "diary", label: "Diary" },
            { id: "log", label: "Log" },
          ]}
          selectedId={tab}
          onSelect={setTab}
        >
          <span />
        </IndexTabs>
      </Cell>
      <Cell note="PageNav · site header">
        <PageNav label="Pages" pages={NAV_PAGES} currentId="collection" />
      </Cell>
    </div>
  );
}

export default function ButtonsPage() {
  return (
    <main className="lab-buttons">
      <h1>Every button in the app</h1>
      <p className="lab-buttons__intro">
        The real components from apps/web, with their real hovers. Hover, press and tab through them.
      </p>

      <Section title="Button" source="ui/button">
        {BUTTONS.map(({ variant, label }) => (
          <div key={variant} className="lab-buttons__row">
            <span className="lab-buttons__label">{variant}</span>
            <Cell note="md">
              <Button variant={variant}>{label}</Button>
            </Cell>
            <Cell note="sm">
              <Button variant={variant} size="sm">
                {label}
              </Button>
            </Cell>
            <Cell note="disabled">
              <Button variant={variant} isDisabled>
                {label}
              </Button>
            </Cell>
            <Cell note="pending">
              <Button variant={variant} isPending>
                {label}
              </Button>
            </Cell>
          </div>
        ))}
      </Section>

      <Section title="ButtonLink" source="ui/button-link">
        <div className="lab-buttons__row">
          <Cell note="primary">
            <ButtonLink href={HERE}>Make a stamp</ButtonLink>
          </Cell>
          <Cell note="secondary">
            <ButtonLink href={HERE} variant="secondary">
              Back to your collection
            </ButtonLink>
          </Cell>
          <Cell note="quiet">
            <ButtonLink href={HERE} variant="quiet">
              See all
            </ButtonLink>
          </Cell>
        </div>
      </Section>

      <Section title="IconButton" source="ui/icon-button">
        {ICON_BUTTONS.map(({ variant, label, icon }) => (
          <div key={variant} className="lab-buttons__row">
            <span className="lab-buttons__label">{variant}</span>
            <Cell note="md">
              <IconButton variant={variant} label={label}>
                {icon}
              </IconButton>
            </Cell>
            <Cell note="sm">
              <IconButton variant={variant} label={label} size="sm">
                {icon}
              </IconButton>
            </Cell>
            <Cell note="disabled">
              <IconButton variant={variant} label={label} isDisabled>
                {icon}
              </IconButton>
            </Cell>
            <Cell note="pending">
              <IconButton variant={variant} label={label} isPending>
                {icon}
              </IconButton>
            </Cell>
          </div>
        ))}
      </Section>

      <Section title="IconButtonLink" source="ui/icon-button-link">
        <div className="lab-buttons__row">
          <Cell note="tertiary">
            <IconButtonLink href={HERE} label="Back to collection">
              <ArrowLeftIcon />
            </IconButtonLink>
          </Cell>
          <Cell note="tertiary">
            <IconButtonLink href={HERE} label="Edit stamp">
              <PencilIcon />
            </IconButtonLink>
          </Cell>
          <Cell note="brand">
            <IconButtonLink href={HERE} label="Log what you're wearing" variant="brand">
              <PlusIcon />
            </IconButtonLink>
          </Cell>
        </div>
      </Section>

      <Section title="Special buttons" source="ui/file-button, ui/color-picker, ui/text-link">
        <div className="lab-buttons__row">
          <Cell note="FileButton · secondary">
            <FileButton variant="secondary" acceptedFileTypes={["image/*"]} onSelect={noop}>
              Upload photo
            </FileButton>
          </Cell>
          <Cell note="ColorButton">
            <ColorButton label="Colour" value="#e0457b" onPress={noop} />
          </Cell>
          <Cell note="TextLink">
            <p>
              No account yet? <TextLink href={HERE}>Sign up</TextLink>
            </p>
          </Cell>
        </div>
      </Section>

      <Section title="Toggle groups and tabs" source="ui/choice-group, ui/icon-choice-group, ui/index-tabs, ui/page-nav">
        <ToggleGroups />
      </Section>
    </main>
  );
}
