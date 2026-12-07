"use client";

import { createContext, useContext } from "react";

export const Tuned = createContext<object>({});
export const useTuned = <T,>() => useContext(Tuned) as Partial<T>;
