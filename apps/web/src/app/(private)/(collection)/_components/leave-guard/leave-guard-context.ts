"use client";

import { createContext, type RefObject } from "react";

export type LeaveHandler = (href: string) => boolean;

export const LeaveGuardContext = createContext<RefObject<LeaveHandler | null> | null>(null);
