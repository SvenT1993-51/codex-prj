import { useState } from 'react';
import { PRESET_LANDMARKS } from '../data/landmarks';
import type { Landmark } from '../types';

interface LandmarkListProps {
  visitedLandmarks: Set<string>;
  customLandmarks: Landmark[];
  onToggle: (id: string) => void;
  onAddCustom: (lm: Omit<Landmark, 'id' | 'isCustom'>) => void;
  onRemoveCustom: (id: string) => void;
}

export default function LandmarkList({
  visitedLandmarks,
  customLandmarks,
  onToggle,
  onAddCustom,
  onRemoveCustom,
}: LandmarkListProps) {
  const [search, setSearch] = useState('');
  const [showVisited, setShowVisited] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCountry, setNewCountry] = useState('');
  const [newLat, setNewLat] = useState('');
  const [newLng, setNewLng] = useState('');
  const [formError, setFormError] = useState('');

  const allLandmarks = [...PRESET_LANDMARKS, ...customLandmarks];

  const filtered = allLandmarks.filter(l => {
    const matchSearch =
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.country.toLowerCase().includes(search.toLowerCase());
    const matchVisited = !showVisited || visitedLandmarks.has(l.id);
    return matchSearch && matchVisited;
  });

  const visitedCount = allLandmarks.filter(l => visitedLandmarks.has(l.id)).length;

  function handleAdd() {
    setFormError('');
    if (!newName.trim()) { setFormError('Name is required'); return; }
    if (!newCountry.trim()) { setFormError('Country is required'); return; }
    const lat = parseFloat(newLat);
    const lng = parseFloat(newLng);
    if (isNaN(lat) || lat < -90 || lat > 90) { setFormError('Latitude must be -90 to 90'); return; }
    if (isNaN(lng) || lng < -180 || lng > 180) { setFormError('Longitude must be -180 to 180'); return; }
    onAddCustom({ name: newName.trim(), country: newCountry.trim(), lat, lng });
    setNewName(''); setNewCountry(''); setNewLat(''); setNewLng('');
    setShowAddForm(false);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-700 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-300">Landmarks</h2>
          <span className="text-xs text-pink-400 font-medium">
            {visitedCount}/{allLandmarks.length}
          </span>
        </div>
        <input
          type="text"
          placeholder="Search landmarks..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-gray-700 text-white text-sm rounded-lg px-3 py-2 placeholder-gray-500 outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer">
            <input
              type="checkbox"
              checked={showVisited}
              onChange={e => setShowVisited(e.target.checked)}
              className="accent-indigo-500"
            />
            Show visited only
          </label>
          <button
            onClick={() => setShowAddForm(v => !v)}
            className="text-xs bg-indigo-700 hover:bg-indigo-600 text-white px-3 py-1 rounded-lg transition-colors"
          >
            + Add custom
          </button>
        </div>

        {showAddForm && (
          <div className="bg-gray-700/60 rounded-xl p-3 space-y-2">
            <p className="text-xs text-gray-400 font-semibold">Add Custom Landmark</p>
            <input
              type="text"
              placeholder="Name"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              className="w-full bg-gray-600 text-white text-xs rounded px-2 py-1.5 placeholder-gray-500 outline-none"
            />
            <input
              type="text"
              placeholder="Country"
              value={newCountry}
              onChange={e => setNewCountry(e.target.value)}
              className="w-full bg-gray-600 text-white text-xs rounded px-2 py-1.5 placeholder-gray-500 outline-none"
            />
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Latitude (-90 to 90)"
                value={newLat}
                onChange={e => setNewLat(e.target.value)}
                className="flex-1 bg-gray-600 text-white text-xs rounded px-2 py-1.5 placeholder-gray-500 outline-none"
              />
              <input
                type="number"
                placeholder="Longitude (-180 to 180)"
                value={newLng}
                onChange={e => setNewLng(e.target.value)}
                className="flex-1 bg-gray-600 text-white text-xs rounded px-2 py-1.5 placeholder-gray-500 outline-none"
              />
            </div>
            {formError && <p className="text-xs text-red-400">{formError}</p>}
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs py-1.5 rounded transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => { setShowAddForm(false); setFormError(''); }}
                className="flex-1 bg-gray-600 hover:bg-gray-500 text-white text-xs py-1.5 rounded transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="overflow-y-auto flex-1 p-2">
        {filtered.length === 0 ? (
          <p className="text-center text-gray-500 text-sm py-8">No landmarks found</p>
        ) : (
          <div className="space-y-0.5">
            {filtered.map(lm => {
              const isVisited = visitedLandmarks.has(lm.id);
              return (
                <div
                  key={lm.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm ${
                    isVisited
                      ? 'bg-pink-900/40 text-pink-300'
                      : 'text-gray-400 hover:bg-gray-700 hover:text-gray-200'
                  }`}
                >
                  <button
                    onClick={() => onToggle(lm.id)}
                    className="flex-1 text-left flex items-start justify-between gap-2"
                  >
                    <div className="flex-1 min-w-0">
                      <div className={`font-medium truncate ${isVisited ? 'text-pink-300' : 'text-gray-300'}`}>
                        {lm.name}
                        {lm.isCustom && (
                          <span className="ml-1.5 text-xs bg-indigo-800 text-indigo-300 px-1 rounded">custom</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">{lm.country}</div>
                    </div>
                    {isVisited && <span className="text-pink-400 text-sm flex-shrink-0 mt-0.5">✓</span>}
                  </button>
                  {lm.isCustom && (
                    <button
                      onClick={() => onRemoveCustom(lm.id)}
                      className="text-gray-600 hover:text-red-400 text-xs flex-shrink-0 px-1"
                      title="Remove custom landmark"
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
