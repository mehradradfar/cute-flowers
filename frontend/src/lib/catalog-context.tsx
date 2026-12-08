"use client";

import { createContext, useContext } from "react";
import { localCatalog, type Catalog } from "./catalog-types";

const CatalogContext = createContext<Catalog>(localCatalog);

export function CatalogProvider({ value, children }: { value: Catalog; children: React.ReactNode }) {
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
