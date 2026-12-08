"use client";

import { useState, useEffect, useCallback } from "react";
import type { SchemaConfig } from "@/lib/types";

const STORAGE_KEY = "dv_schema_config";

const DEFAULT_CONFIG: SchemaConfig = {
  requiredFields: [],
  dateFieldPatterns: [],
};

function readFromStorage(): SchemaConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return JSON.parse(raw) as SchemaConfig;
  } catch {
    return DEFAULT_CONFIG;
  }
}

function writeToStorage(config: SchemaConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // localStorage unavailable — silently ignore
  }
}

export function useSchemaConfig() {
  const [config, setConfig] = useState<SchemaConfig>(DEFAULT_CONFIG);

  // Rehydrate from localStorage after mount (avoids SSR mismatch)
  useEffect(() => {
    setConfig(readFromStorage());
  }, []);

  const updateConfig = useCallback((next: SchemaConfig) => {
    setConfig(next);
    writeToStorage(next);
  }, []);

  const addRequiredField = useCallback(
    (field: string) => {
      const trimmed = field.trim();
      if (!trimmed || config.requiredFields.includes(trimmed)) return;
      updateConfig({
        ...config,
        requiredFields: [...config.requiredFields, trimmed],
      });
    },
    [config, updateConfig]
  );

  const removeRequiredField = useCallback(
    (field: string) => {
      updateConfig({
        ...config,
        requiredFields: config.requiredFields.filter((f) => f !== field),
      });
    },
    [config, updateConfig]
  );

  const addDatePattern = useCallback(
    (pattern: string) => {
      const trimmed = pattern.trim();
      if (!trimmed || config.dateFieldPatterns.includes(trimmed)) return;
      updateConfig({
        ...config,
        dateFieldPatterns: [...config.dateFieldPatterns, trimmed],
      });
    },
    [config, updateConfig]
  );

  const removeDatePattern = useCallback(
    (pattern: string) => {
      updateConfig({
        ...config,
        dateFieldPatterns: config.dateFieldPatterns.filter((p) => p !== pattern),
      });
    },
    [config, updateConfig]
  );

  const resetConfig = useCallback(() => {
    updateConfig(DEFAULT_CONFIG);
  }, [updateConfig]);

  return {
    config,
    addRequiredField,
    removeRequiredField,
    addDatePattern,
    removeDatePattern,
    resetConfig,
  };
}
