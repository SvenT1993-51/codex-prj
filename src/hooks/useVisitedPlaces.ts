import { useState, useCallback } from 'react';
import type { AppState, Landmark } from '../types';

const STORAGE_KEY = 'scratchmap-travel-data';

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { visited: { countries: [], unescoSites: [], landmarks: [] }, customLandmarks: [] };
    return JSON.parse(raw) as AppState;
  } catch {
    return { visited: { countries: [], unescoSites: [], landmarks: [] }, customLandmarks: [] };
  }
}

function saveState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function useVisitedPlaces() {
  const [state, setState] = useState<AppState>(loadState);

  const visitedCountries = new Set(state.visited.countries);
  const visitedUnesco = new Set(state.visited.unescoSites);
  const visitedLandmarks = new Set(state.visited.landmarks);

  const toggleCountry = useCallback((id: string) => {
    setState(prev => {
      const set = new Set(prev.visited.countries);
      set.has(id) ? set.delete(id) : set.add(id);
      const next = { ...prev, visited: { ...prev.visited, countries: [...set] } };
      saveState(next);
      return next;
    });
  }, []);

  const toggleUnesco = useCallback((id: string) => {
    setState(prev => {
      const set = new Set(prev.visited.unescoSites);
      set.has(id) ? set.delete(id) : set.add(id);
      const next = { ...prev, visited: { ...prev.visited, unescoSites: [...set] } };
      saveState(next);
      return next;
    });
  }, []);

  const toggleLandmark = useCallback((id: string) => {
    setState(prev => {
      const set = new Set(prev.visited.landmarks);
      set.has(id) ? set.delete(id) : set.add(id);
      const next = { ...prev, visited: { ...prev.visited, landmarks: [...set] } };
      saveState(next);
      return next;
    });
  }, []);

  const addCustomLandmark = useCallback((landmark: Omit<Landmark, 'id' | 'isCustom'>) => {
    setState(prev => {
      const newLandmark: Landmark = {
        ...landmark,
        id: `custom-${Date.now()}`,
        isCustom: true,
      };
      const next = { ...prev, customLandmarks: [...prev.customLandmarks, newLandmark] };
      saveState(next);
      return next;
    });
  }, []);

  const removeCustomLandmark = useCallback((id: string) => {
    setState(prev => {
      const next = {
        ...prev,
        customLandmarks: prev.customLandmarks.filter(l => l.id !== id),
        visited: { ...prev.visited, landmarks: prev.visited.landmarks.filter(l => l !== id) },
      };
      saveState(next);
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    const fresh: AppState = { visited: { countries: [], unescoSites: [], landmarks: [] }, customLandmarks: [] };
    saveState(fresh);
    setState(fresh);
  }, []);

  return {
    visitedCountries,
    visitedUnesco,
    visitedLandmarks,
    customLandmarks: state.customLandmarks,
    toggleCountry,
    toggleUnesco,
    toggleLandmark,
    addCustomLandmark,
    removeCustomLandmark,
    resetAll,
  };
}
