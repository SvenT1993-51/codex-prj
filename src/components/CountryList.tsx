import { useState } from 'react';
import { COUNTRIES, CONTINENTS } from '../data/countries';

interface CountryListProps {
  visitedCountries: Set<string>;
  onToggle: (id: string) => void;
}

export default function CountryList({ visitedCountries, onToggle }: CountryListProps) {
  const [search, setSearch] = useState('');
  const [continentFilter, setContinentFilter] = useState('All');
  const [showOnlyVisited, setShowOnlyVisited] = useState(false);

  const filtered = COUNTRIES.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchContinent = continentFilter === 'All' || c.continent === continentFilter;
    const matchVisited = !showOnlyVisited || visitedCountries.has(c.id);
    return matchSearch && matchContinent && matchVisited;
  });

  const visitedCount = COUNTRIES.filter(c => visitedCountries.has(c.id)).length;

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-700 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-300">Countries</h2>
          <span className="text-xs text-green-400 font-medium">
            {visitedCount}/{COUNTRIES.length} visited
          </span>
        </div>
        <input
          type="text"
          placeholder="Search countries..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-gray-700 text-white text-sm rounded-lg px-3 py-2 placeholder-gray-500 outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <div className="flex flex-wrap gap-1">
          {['All', ...CONTINENTS].map(c => (
            <button
              key={c}
              onClick={() => setContinentFilter(c)}
              className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
                continentFilter === c
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer">
          <input
            type="checkbox"
            checked={showOnlyVisited}
            onChange={e => setShowOnlyVisited(e.target.checked)}
            className="accent-indigo-500"
          />
          Show visited only
        </label>
      </div>

      <div className="overflow-y-auto flex-1 p-2">
        {filtered.length === 0 ? (
          <p className="text-center text-gray-500 text-sm py-8">No countries found</p>
        ) : (
          <div className="space-y-0.5">
            {filtered.map(country => {
              const isVisited = visitedCountries.has(country.id);
              return (
                <button
                  key={country.id}
                  onClick={() => onToggle(country.id)}
                  className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-lg transition-colors text-sm ${
                    isVisited
                      ? 'bg-green-900/40 text-green-300 hover:bg-green-900/60'
                      : 'text-gray-400 hover:bg-gray-700 hover:text-gray-200'
                  }`}
                >
                  <span>{country.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-600">{country.continent}</span>
                    {isVisited && <span className="text-green-400 text-xs">✓</span>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
