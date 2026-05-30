import { COUNTRIES, CONTINENTS } from '../data/countries';
import { UNESCO_SITES } from '../data/unescoSites';
import { PRESET_LANDMARKS } from '../data/landmarks';
import type { Landmark } from '../types';

interface StatsPanelProps {
  visitedCountries: Set<string>;
  visitedUnesco: Set<string>;
  visitedLandmarks: Set<string>;
  customLandmarks: Landmark[];
}

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
      <div
        className="h-2 rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
}

export default function StatsPanel({ visitedCountries, visitedUnesco, visitedLandmarks, customLandmarks }: StatsPanelProps) {
  const totalCountries = COUNTRIES.length;
  const totalUnesco = UNESCO_SITES.length;
  const totalLandmarks = PRESET_LANDMARKS.length + customLandmarks.length;
  const visitedCustom = customLandmarks.filter(l => visitedLandmarks.has(l.id)).length;
  const visitedPreset = PRESET_LANDMARKS.filter(l => visitedLandmarks.has(l.id)).length;
  const totalVisitedLandmarks = visitedPreset + visitedCustom;

  const continentStats = CONTINENTS.map(continent => {
    const countriesInContinent = COUNTRIES.filter(c => c.continent === continent);
    const visitedInContinent = countriesInContinent.filter(c => visitedCountries.has(c.id)).length;
    return { continent, total: countriesInContinent.length, visited: visitedInContinent };
  });

  const unescoByCategory = {
    Cultural: { total: UNESCO_SITES.filter(s => s.category === 'Cultural').length, visited: UNESCO_SITES.filter(s => s.category === 'Cultural' && visitedUnesco.has(s.id)).length },
    Natural: { total: UNESCO_SITES.filter(s => s.category === 'Natural').length, visited: UNESCO_SITES.filter(s => s.category === 'Natural' && visitedUnesco.has(s.id)).length },
    Mixed: { total: UNESCO_SITES.filter(s => s.category === 'Mixed').length, visited: UNESCO_SITES.filter(s => s.category === 'Mixed' && visitedUnesco.has(s.id)).length },
  };

  const pct = (v: number, t: number) => t === 0 ? 0 : Math.round((v / t) * 100);

  return (
    <div className="p-4 space-y-6 overflow-y-auto h-full">
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Travel Statistics</h2>

        {/* Overview */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-gray-800 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold text-green-400">{visitedCountries.size}</div>
            <div className="text-xs text-gray-400 mt-1">Countries</div>
            <div className="text-xs text-gray-500">{pct(visitedCountries.size, totalCountries)}% of {totalCountries}</div>
          </div>
          <div className="bg-gray-800 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold text-amber-400">{visitedUnesco.size}</div>
            <div className="text-xs text-gray-400 mt-1">UNESCO Sites</div>
            <div className="text-xs text-gray-500">{pct(visitedUnesco.size, totalUnesco)}% of {totalUnesco}</div>
          </div>
          <div className="bg-gray-800 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold text-pink-400">{totalVisitedLandmarks}</div>
            <div className="text-xs text-gray-400 mt-1">Landmarks</div>
            <div className="text-xs text-gray-500">{pct(totalVisitedLandmarks, totalLandmarks)}% of {totalLandmarks}</div>
          </div>
        </div>

        {/* Countries by Continent */}
        <div className="bg-gray-800 rounded-xl p-4 mb-4">
          <h3 className="text-sm font-semibold text-gray-300 mb-3">Countries by Continent</h3>
          <div className="space-y-3">
            {continentStats.map(({ continent, total, visited }) => (
              <div key={continent}>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>{continent}</span>
                  <span className="text-white font-medium">{visited}/{total}</span>
                </div>
                <ProgressBar value={visited} max={total} color="#22c55e" />
              </div>
            ))}
          </div>
        </div>

        {/* UNESCO by category */}
        <div className="bg-gray-800 rounded-xl p-4 mb-4">
          <h3 className="text-sm font-semibold text-gray-300 mb-3">UNESCO by Category</h3>
          <div className="space-y-3">
            {Object.entries(unescoByCategory).map(([cat, { total, visited }]) => (
              <div key={cat}>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>{cat}</span>
                  <span className="text-white font-medium">{visited}/{total}</span>
                </div>
                <ProgressBar
                  value={visited}
                  max={total}
                  color={cat === 'Cultural' ? '#f59e0b' : cat === 'Natural' ? '#10b981' : '#a78bfa'}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Traveler rank */}
        <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-gray-300 mb-2">Traveler Rank</h3>
          <div className="text-center">
            <div className="text-3xl mb-1">
              {visitedCountries.size === 0 ? '🌱' :
               visitedCountries.size < 5 ? '🌍' :
               visitedCountries.size < 15 ? '✈️' :
               visitedCountries.size < 30 ? '🧭' :
               visitedCountries.size < 60 ? '🗺️' :
               visitedCountries.size < 100 ? '🌟' : '👑'}
            </div>
            <div className="text-white font-bold text-sm">
              {visitedCountries.size === 0 ? 'Homebody' :
               visitedCountries.size < 5 ? 'Day Tripper' :
               visitedCountries.size < 15 ? 'Explorer' :
               visitedCountries.size < 30 ? 'Globetrotter' :
               visitedCountries.size < 60 ? 'World Wanderer' :
               visitedCountries.size < 100 ? 'Century Clubber' : 'Travel Legend'}
            </div>
            <div className="text-gray-400 text-xs mt-1">
              {visitedCountries.size === 0 ? 'Start your journey!' :
               visitedCountries.size < 5 ? `${5 - visitedCountries.size} more countries to Explorer` :
               visitedCountries.size < 15 ? `${15 - visitedCountries.size} more to Globetrotter` :
               visitedCountries.size < 30 ? `${30 - visitedCountries.size} more to World Wanderer` :
               visitedCountries.size < 60 ? `${60 - visitedCountries.size} more to Century Clubber` :
               visitedCountries.size < 100 ? `${100 - visitedCountries.size} more to Travel Legend` :
               'You\'ve conquered the world!'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
