export class RedirectSignal extends Error {
  constructor(readonly href: string) {
    super(`Redirect to ${href}`);
  }
}

export class NotFoundSignal extends Error {
  constructor() {
    super("Not found");
  }
}

export function isSignal(error: unknown) {
  return error instanceof RedirectSignal || error instanceof NotFoundSignal;
}
