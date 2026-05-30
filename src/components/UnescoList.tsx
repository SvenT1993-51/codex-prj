import { useState } from 'react';
import { UNESCO_SITES } from '../data/unescoSites';

interface UnescoListProps {
  visitedUnesco: Set<string>;
  onToggle: (id: string) => void;
}

const CATEGORIES = ['All', 'Cultural', 'Natural', 'Mixed'] as const;

export default function UnescoList({ visitedUnesco, onToggle }: UnescoListProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [showVisited, setShowVisited] = useState(false);

  const filtered = UNESCO_SITES.filter(s => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.country.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 'All' || s.category === catFilter;
    const matchVisited = !showVisited || visitedUnesco.has(s.id);
    return matchSearch && matchCat && matchVisited;
  }).sort((a, b) => a.name.localeCompare(b.name));

  const categoryColor = (cat: string) =>
    cat === 'Cultural' ? 'text-amber-400' : cat === 'Natural' ? 'text-emerald-400' : 'text-violet-400';

  const categoryBg = (cat: string) =>
    cat === 'Cultural' ? 'bg-amber-900/40' : cat === 'Natural' ? 'bg-emerald-900/40' : 'bg-violet-900/40';

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-700 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-300">UNESCO World Heritage Sites</h2>
          <span className="text-xs text-amber-400 font-medium">
            {visitedUnesco.size}/{UNESCO_SITES.length}
          </span>
        </div>
        <input
          type="text"
          placeholder="Search sites or country..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-gray-700 text-white text-sm rounded-lg px-3 py-2 placeholder-gray-500 outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <div className="flex gap-1">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCatFilter(cat)}
              className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
                catFilter === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer">
          <input
            type="checkbox"
            checked={showVisited}
            onChange={e => setShowVisited(e.target.checked)}
            className="accent-indigo-500"
          />
          Show visited only
        </label>
      </div>

      <div className="overflow-y-auto flex-1 p-2">
        {filtered.length === 0 ? (
          <p className="text-center text-gray-500 text-sm py-8">No sites found</p>
        ) : (
          <div className="space-y-0.5">
            {filtered.map(site => {
              const isVisited = visitedUnesco.has(site.id);
              return (
                <button
                  key={site.id}
                  onClick={() => onToggle(site.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${
                    isVisited
                      ? `${categoryBg(site.category)} hover:opacity-80`
                      : 'text-gray-400 hover:bg-gray-700 hover:text-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className={`font-medium truncate ${isVisited ? categoryColor(site.category) : 'text-gray-300'}`}>
                        {site.name}
                      </div>
                      <div className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                        <span>{site.country}</span>
                        <span>·</span>
                        <span>{site.year}</span>
                        <span className={`text-xs px-1 rounded ${categoryColor(site.category)}`}>
                          {site.category}
                        </span>
                      </div>
                    </div>
                    {isVisited && <span className={`${categoryColor(site.category)} text-sm flex-shrink-0 mt-0.5`}>✓</span>}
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
