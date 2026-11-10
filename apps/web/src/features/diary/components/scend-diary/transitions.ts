export function afterTwoFrames() {
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

export async function transitionsFinished(element: Element | null) {
  await afterTwoFrames();

  const transitions =
    element
      ?.getAnimations({ subtree: true })
      .filter((animation) => animation instanceof CSSTransition) ?? [];

  await Promise.allSettled(transitions.map((transition) => transition.finished));
}
