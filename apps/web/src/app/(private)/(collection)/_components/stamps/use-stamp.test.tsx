import { renderHook } from "@testing-library/react";
import type { PropsWithChildren } from "react";
import { describe, expect, it } from "vitest";
import type { Stamp } from "@scend/contracts";
import StampsProvider from "./stamps-provider";
import { useStamp } from "./use-stamp";

const STAMPS = [{ id: "stamp-1" }, { id: "stamp-2" }] as Stamp[];

function Wrapper({ children }: PropsWithChildren) {
  return <StampsProvider stamps={STAMPS}>{children}</StampsProvider>;
}

describe("useStamp", () => {
  it("finds the stamp with the given id", () => {
    const { result } = renderHook(() => useStamp("stamp-2"), { wrapper: Wrapper });

    expect(result.current).toBe(STAMPS[1]);
  });

  it("returns undefined for an id that isn't in the list", () => {
    const { result } = renderHook(() => useStamp("missing"), { wrapper: Wrapper });

    expect(result.current).toBeUndefined();
  });
});
