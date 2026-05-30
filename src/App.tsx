import { useState, Suspense } from 'react';
import { lazy } from 'react';
import { useVisitedPlaces } from './hooks/useVisitedPlaces';
import { UNESCO_SITES } from './data/unescoSites';
import { PRESET_LANDMARKS } from './data/landmarks';
import CountryList from './components/CountryList';
import UnescoList from './components/UnescoList';
import LandmarkList from './components/LandmarkList';
import StatsPanel from './components/StatsPanel';
import type { TabType } from './types';

const WorldMap = lazy(() => import('./components/WorldMap'));

const TABS: { id: TabType; label: string; icon: string }[] = [
  { id: 'map', label: 'Map', icon: '🗺️' },
  { id: 'countries', label: 'Countries', icon: '🌍' },
  { id: 'unesco', label: 'UNESCO', icon: '🏛️' },
  { id: 'landmarks', label: 'Landmarks', icon: '📍' },
  { id: 'stats', label: 'Stats', icon: '📊' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('map');
  const [showUnescoMarkers, setShowUnescoMarkers] = useState(false);
  const [showLandmarkMarkers, setShowLandmarkMarkers] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const {
    visitedCountries,
    visitedUnesco,
    visitedLandmarks,
    customLandmarks,
    toggleCountry,
    toggleUnesco,
    toggleLandmark,
    addCustomLandmark,
    removeCustomLandmark,
    resetAll,
  } = useVisitedPlaces();

  const allLandmarks = [...PRESET_LANDMARKS, ...customLandmarks];

  const totalVisited = visitedCountries.size + visitedUnesco.size +
    allLandmarks.filter(l => visitedLandmarks.has(l.id)).length;

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-gray-950 border-b border-gray-800 z-10 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(v => !v)}
            className="text-gray-400 hover:text-white transition-colors text-lg"
            title="Toggle sidebar"
          >
            ☰
          </button>
          <div>
            <h1 className="text-base font-bold text-white leading-tight">ScratchMap</h1>
            <p className="text-xs text-gray-500">Travel Tracker</p>
          </div>
        </div>

        {/* Summary badges */}
        <div className="hidden sm:flex items-center gap-3 text-xs">
          <span className="bg-green-900/50 text-green-400 px-2 py-1 rounded-full">
            {visitedCountries.size} countries
          </span>
          <span className="bg-amber-900/50 text-amber-400 px-2 py-1 rounded-full">
            {visitedUnesco.size} UNESCO
          </span>
          <span className="bg-pink-900/50 text-pink-400 px-2 py-1 rounded-full">
            {allLandmarks.filter(l => visitedLandmarks.has(l.id)).length} landmarks
          </span>
        </div>

        <div className="flex items-center gap-2">
          {totalVisited > 0 && (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="text-xs text-gray-500 hover:text-red-400 transition-colors px-2 py-1"
              title="Reset all data"
            >
              Reset
            </button>
          )}
        </div>
      </header>

      {/* Reset confirmation */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
          <div className="bg-gray-800 rounded-2xl p-6 mx-4 max-w-sm w-full shadow-2xl">
            <h3 className="text-white font-semibold mb-2">Reset all data?</h3>
            <p className="text-gray-400 text-sm mb-4">
              This will clear all {totalVisited} visited places. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => { resetAll(); setShowResetConfirm(false); }}
                className="flex-1 bg-red-700 hover:bg-red-600 text-white py-2 rounded-xl text-sm transition-colors"
              >
                Reset all
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-xl text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <aside
          className={`flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col transition-all duration-300 overflow-hidden ${
            sidebarOpen ? 'w-72' : 'w-0'
          }`}
        >
          {/* Tab bar */}
          <div className="flex border-b border-gray-800 flex-shrink-0">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center py-2 text-xs transition-colors ${
                  activeTab === tab.id
                    ? 'text-indigo-400 border-b-2 border-indigo-500 bg-gray-800/50'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
                title={tab.label}
              >
                <span className="text-base leading-none">{tab.icon}</span>
                <span className="mt-0.5 hidden">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Map layer controls (shown when map tab active) */}
          {activeTab === 'map' && (
            <div className="p-3 border-b border-gray-800 flex-shrink-0 space-y-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Map Layers</p>
              <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showUnescoMarkers}
                  onChange={e => setShowUnescoMarkers(e.target.checked)}
                  className="accent-amber-500"
                />
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
                UNESCO Sites
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showLandmarkMarkers}
                  onChange={e => setShowLandmarkMarkers(e.target.checked)}
                  className="accent-pink-500"
                />
                <span className="w-2 h-2 rounded-full bg-pink-500 inline-block"></span>
                Landmarks
              </label>
              <p className="text-xs text-gray-600 mt-1">Click countries on map to mark visited</p>
            </div>
          )}

          {/* Tab content */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {activeTab === 'map' && (
              <div className="p-4 text-center text-gray-500 text-sm">
                <p className="mb-2 text-gray-400 font-medium">Quick Tips</p>
                <ul className="text-xs space-y-1.5 text-left">
                  <li>• Click any country to mark it visited</li>
                  <li>• Scroll / pinch to zoom the map</li>
                  <li>• Drag to pan</li>
                  <li>• Enable layers to show UNESCO / landmarks</li>
                  <li>• Switch tabs to manage your list</li>
                </ul>
                <div className="mt-4 space-y-2 text-left">
                  <p className="text-xs font-medium text-gray-400">Legend</p>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-4 h-4 rounded bg-green-500 flex-shrink-0 inline-block"></span>
                    <span>Visited country</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-4 h-4 rounded bg-slate-700 flex-shrink-0 inline-block"></span>
                    <span>Unvisited country</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-3 h-3 rounded-full bg-amber-500 flex-shrink-0 inline-block"></span>
                    <span>UNESCO site</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-3 h-3 rounded-full bg-pink-500 flex-shrink-0 inline-block"></span>
                    <span>Landmark</span>
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'countries' && (
              <CountryList visitedCountries={visitedCountries} onToggle={toggleCountry} />
            )}
            {activeTab === 'unesco' && (
              <UnescoList visitedUnesco={visitedUnesco} onToggle={toggleUnesco} />
            )}
            {activeTab === 'landmarks' && (
              <LandmarkList
                visitedLandmarks={visitedLandmarks}
                customLandmarks={customLandmarks}
                onToggle={toggleLandmark}
                onAddCustom={addCustomLandmark}
                onRemoveCustom={removeCustomLandmark}
              />
            )}
            {activeTab === 'stats' && (
              <StatsPanel
                visitedCountries={visitedCountries}
                visitedUnesco={visitedUnesco}
                visitedLandmarks={visitedLandmarks}
                customLandmarks={customLandmarks}
              />
            )}
          </div>
        </aside>

        {/* Map area */}
        <main className="flex-1 min-w-0 relative bg-gray-950">
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-3">🌍</div>
                  <p className="text-gray-400 text-sm">Loading world map...</p>
                </div>
              </div>
            }
          >
            <WorldMap
              visitedCountries={visitedCountries}
              visitedUnesco={visitedUnesco}
              visitedLandmarks={visitedLandmarks}
              onToggleCountry={toggleCountry}
              showUnescoMarkers={showUnescoMarkers}
              showLandmarkMarkers={showLandmarkMarkers}
              unescoSites={UNESCO_SITES}
              landmarks={allLandmarks}
              onToggleUnesco={toggleUnesco}
              onToggleLandmark={toggleLandmark}
            />
          </Suspense>

          {/* Mobile tab bar */}
          <div className="absolute bottom-0 left-0 right-0 sm:hidden bg-gray-950/90 border-t border-gray-800 flex">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSidebarOpen(true);
                }}
                className={`flex-1 flex flex-col items-center py-2 text-xs transition-colors ${
                  activeTab === tab.id ? 'text-indigo-400' : 'text-gray-500'
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <span className="text-xs">{tab.label}</span>
              </button>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
