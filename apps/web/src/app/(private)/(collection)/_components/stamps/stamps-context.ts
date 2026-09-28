"use client";

import { createContext } from "react";
import type { Stamp } from "@scend/contracts";

export const StampsContext = createContext<Stamp[]>([]);
