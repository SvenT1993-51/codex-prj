import { useState, useCallback } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup, Marker } from 'react-simple-maps';
import type { UnescoSite, Landmark } from '../types';

const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

// Map from world-atlas numeric ID (as string) to ISO 3166-1 alpha-3
const NUMERIC_TO_ISO3: Record<string, string> = {
  '4': 'AFG', '8': 'ALB', '12': 'DZA', '24': 'AGO', '32': 'ARG',
  '36': 'AUS', '40': 'AUT', '50': 'BGD', '56': 'BEL', '64': 'BTN',
  '68': 'BOL', '76': 'BRA', '100': 'BGR', '104': 'MMR', '116': 'KHM',
  '120': 'CMR', '124': 'CAN', '140': 'CAF', '144': 'LKA', '152': 'CHL',
  '156': 'CHN', '170': 'COL', '180': 'COD', '188': 'CRI', '191': 'HRV',
  '192': 'CUB', '196': 'CYP', '203': 'CZE', '204': 'BEN', '208': 'DNK',
  '214': 'DOM', '218': 'ECU', '222': 'SLV', '231': 'ETH', '232': 'ERI',
  '233': 'EST', '246': 'FIN', '250': 'FRA', '266': 'GAB', '276': 'DEU',
  '288': 'GHA', '300': 'GRC', '320': 'GTM', '324': 'GIN', '328': 'GUY',
  '332': 'HTI', '340': 'HND', '344': 'HKG', '348': 'HUN', '356': 'IND',
  '360': 'IDN', '364': 'IRN', '368': 'IRQ', '372': 'IRL', '376': 'ISR',
  '380': 'ITA', '388': 'JAM', '392': 'JPN', '398': 'KAZ', '400': 'JOR',
  '404': 'KEN', '408': 'PRK', '410': 'KOR', '414': 'KWT', '417': 'KGZ',
  '418': 'LAO', '422': 'LBN', '426': 'LSO', '428': 'LVA', '430': 'LBR',
  '434': 'LBY', '438': 'LIE', '440': 'LTU', '442': 'LUX', '450': 'MDG',
  '454': 'MWI', '458': 'MYS', '462': 'MDV', '466': 'MLI', '470': 'MLT',
  '478': 'MRT', '480': 'MUS', '484': 'MEX', '492': 'MCO', '496': 'MNG',
  '498': 'MDA', '499': 'MNE', '504': 'MAR', '508': 'MOZ', '512': 'OMN',
  '516': 'NAM', '524': 'NPL', '528': 'NLD', '554': 'NZL', '558': 'NIC',
  '562': 'NER', '566': 'NGA', '578': 'NOR', '586': 'PAK', '591': 'PAN',
  '598': 'PNG', '600': 'PRY', '604': 'PER', '608': 'PHL', '616': 'POL',
  '620': 'PRT', '624': 'GNB', '626': 'TLS', '634': 'QAT', '642': 'ROU',
  '643': 'RUS', '646': 'RWA', '682': 'SAU', '686': 'SEN', '688': 'SRB',
  '694': 'SLE', '702': 'SGP', '703': 'SVK', '704': 'VNM', '705': 'SVN',
  '706': 'SOM', '710': 'ZAF', '716': 'ZWE', '724': 'ESP', '728': 'SSD',
  '729': 'SDN', '740': 'SUR', '748': 'SWZ', '752': 'SWE', '756': 'CHE',
  '760': 'SYR', '762': 'TJK', '764': 'THA', '768': 'TGO', '780': 'TTO',
  '784': 'ARE', '788': 'TUN', '792': 'TUR', '795': 'TKM', '800': 'UGA',
  '804': 'UKR', '807': 'MKD', '818': 'EGY', '826': 'GBR', '840': 'USA',
  '858': 'URY', '860': 'UZB', '862': 'VEN', '882': 'WSM', '887': 'YEM',
  '894': 'ZMB', '20': 'AND', '28': 'ATG', '31': 'AZE', '44': 'BHS',
  '48': 'BHR', '52': 'BRB', '60': 'BLR', '70': 'BIH', '84': 'BLZ',
  '90': 'SLB', '96': 'BRN', '108': 'BDI', '132': 'CPV', '158': 'TWN',
  '174': 'COM', '212': 'DMA', '226': 'GNQ', '242': 'FJI', '262': 'DJI',
  '268': 'GEO', '270': 'GMB', '275': 'PSE', '308': 'GRD', '336': 'VAT',
  '352': 'ISL', '520': 'NRU', '548': 'VUT', '583': 'FSM', '584': 'MHL',
  '585': 'PLW', '659': 'KNA', '662': 'LCA', '670': 'VCT', '678': 'STP',
  '690': 'SYC', '776': 'TON', '798': 'TUV',
};

interface WorldMapProps {
  visitedCountries: Set<string>;
  visitedUnesco: Set<string>;
  visitedLandmarks: Set<string>;
  onToggleCountry: (id: string) => void;
  showUnescoMarkers: boolean;
  showLandmarkMarkers: boolean;
  unescoSites: UnescoSite[];
  landmarks: Landmark[];
  onToggleUnesco: (id: string) => void;
  onToggleLandmark: (id: string) => void;
}

interface GeoFeature {
  id: string;
  properties: { name: string };
}

export default function WorldMap({
  visitedCountries,
  visitedUnesco,
  visitedLandmarks,
  onToggleCountry,
  showUnescoMarkers,
  showLandmarkMarkers,
  unescoSites,
  landmarks,
  onToggleUnesco,
  onToggleLandmark,
}: WorldMapProps) {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; text: string } | null>(null);
  const [position, setPosition] = useState<{ coordinates: [number, number]; zoom: number }>({
    coordinates: [0, 20],
    zoom: 1,
  });

  const handleMoveEnd = useCallback((pos: { coordinates: [number, number]; zoom: number }) => {
    setPosition(pos);
  }, []);

  const getCountryId = (geo: GeoFeature): string => NUMERIC_TO_ISO3[geo.id] ?? geo.id;

  const markerRadius = position.zoom > 3 ? 4 : position.zoom > 1.5 ? 3 : 2;

  return (
    <div className="relative w-full h-full">
      <ComposableMap
        projection="geoNaturalEarth1"
        projectionConfig={{ scale: 153 }}
        style={{ width: '100%', height: '100%' }}
      >
        <ZoomableGroup
          zoom={position.zoom}
          center={position.coordinates}
          onMoveEnd={handleMoveEnd}
          maxZoom={12}
          minZoom={0.8}
        >
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              (geographies as unknown as GeoFeature[]).map((geo) => {
                const id = getCountryId(geo);
                const isVisited = visitedCountries.has(id);
                return (
                  <Geography
                    key={geo.id}
                    geography={geo as unknown as object}
                    onClick={() => onToggleCountry(id)}
                    onMouseEnter={(e) => {
                      setTooltip({
                        x: e.clientX,
                        y: e.clientY,
                        text: `${String(geo.properties.name)}${isVisited ? ' ✓' : ''}`,
                      });
                    }}
                    onMouseLeave={() => setTooltip(null)}
                    style={{
                      default: {
                        fill: isVisited ? '#22c55e' : '#334155',
                        stroke: '#1e293b',
                        strokeWidth: 0.5,
                        outline: 'none',
                        transition: 'fill 0.2s ease',
                      },
                      hover: {
                        fill: isVisited ? '#16a34a' : '#f4d03f',
                        stroke: '#1e293b',
                        strokeWidth: 0.5,
                        outline: 'none',
                        cursor: 'pointer',
                      },
                      pressed: {
                        fill: isVisited ? '#15803d' : '#e2b41a',
                        stroke: '#1e293b',
                        strokeWidth: 0.5,
                        outline: 'none',
                      },
                    }}
                  />
                );
              })
            }
          </Geographies>

          {showUnescoMarkers &&
            unescoSites.map(site => (
              <Marker
                key={site.id}
                coordinates={[site.lng, site.lat]}
                onClick={() => onToggleUnesco(site.id)}
                onMouseEnter={(e) =>
                  setTooltip({ x: e.clientX, y: e.clientY, text: `🏛 ${site.name}` })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                <circle
                  r={markerRadius}
                  fill={visitedUnesco.has(site.id) ? '#f59e0b' : '#6b7280'}
                  stroke={visitedUnesco.has(site.id) ? '#fbbf24' : '#4b5563'}
                  strokeWidth={1}
                  style={{ cursor: 'pointer' }}
                />
              </Marker>
            ))}

          {showLandmarkMarkers &&
            landmarks.map(lm => (
              <Marker
                key={lm.id}
                coordinates={[lm.lng, lm.lat]}
                onClick={() => onToggleLandmark(lm.id)}
                onMouseEnter={(e) =>
                  setTooltip({ x: e.clientX, y: e.clientY, text: `📍 ${lm.name}` })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                <circle
                  r={markerRadius}
                  fill={visitedLandmarks.has(lm.id) ? '#ec4899' : '#6b7280'}
                  stroke={visitedLandmarks.has(lm.id) ? '#f9a8d4' : '#4b5563'}
                  strokeWidth={1}
                  style={{ cursor: 'pointer' }}
                />
              </Marker>
            ))}
        </ZoomableGroup>
      </ComposableMap>

      {tooltip && (
        <div
          className="fixed z-50 px-2 py-1 text-xs text-white bg-gray-900 rounded shadow-lg pointer-events-none"
          style={{ left: tooltip.x + 12, top: tooltip.y - 28 }}
        >
          {tooltip.text}
        </div>
      )}
    </div>
  );
}
