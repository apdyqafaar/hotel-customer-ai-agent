"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import React, { useState } from "react";
import { getQueryClient } from "./client";

const QueryProvider = ({ children }: { children: React.ReactNode }) => {
  const [queryClient] = useState(() => getQueryClient());
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

export default QueryProvider;
