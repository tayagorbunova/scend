export type Experiment = {
  id: string;
  label: string;
  options: readonly [string, ...string[]];
};

export const EXPERIMENTS: Experiment[] = [];
