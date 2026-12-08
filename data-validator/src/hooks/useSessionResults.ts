"use client";

import { useState, useEffect, useCallback } from "react";
import type { ValidationResult } from "@/lib/types";

type ApiResponse = ValidationResult | { error: string; fileName?: string };

const STORAGE_KEY = "dv_session_results";

function readFromStorage(): ApiResponse[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ApiResponse[];
  } catch {
    return [];
  }
}

function writeToStorage(results: ApiResponse[]): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(results));
  } catch {
    // sessionStorage unavailable or quota exceeded — silently ignore
  }
}

export function useSessionResults() {
  const [results, setResults] = useState<ApiResponse[]>([]);

  // Rehydrate after mount
  useEffect(() => {
    setResults(readFromStorage());
  }, []);

  const updateResults = useCallback((next: ApiResponse[]) => {
    setResults(next);
    writeToStorage(next);
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return { results, updateResults, clearResults };
}
