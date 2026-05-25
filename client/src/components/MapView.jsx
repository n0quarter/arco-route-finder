import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import styles from './MapView.module.css';
import RouteCard from './RouteCard';

const DIFFICULTY_COLORS = {
  Leicht: '#3ecf8e',
  Mittel: '#f7c948',
  Schwer: '#f76b6b',
  'Sehr schwer': '#f76b6b',
};

// Fits map bounds to current routes whenever they change, and fixes size on mount
function BoundsFitter({ routes }) {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    if (!routes.length) return;
    const bounds = routes.map((r) => [r.lat, r.lon]);
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }, [routes, map]);
  return null;
}

export default function MapView({ routes }) {
  const { t } = useTranslation();
  const withCoords = routes.filter((r) => r.lat && r.lon);

  return (
    <div className={styles.wrap}>
      <MapContainer
        center={[45.88, 10.88]}
        zoom={12}
        className={styles.map}
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <BoundsFitter routes={withCoords} />
        {withCoords.map((r) => (
          <CircleMarker
            key={r.slug}
            center={[r.lat, r.lon]}
            radius={7}
            pathOptions={{
              color: DIFFICULTY_COLORS[r.difficultyLevel] || '#8b90a8',
              fillColor: DIFFICULTY_COLORS[r.difficultyLevel] || '#8b90a8',
              fillOpacity: 0.85,
              weight: 1.5,
            }}
          >
            <Popup className={styles.popup}>
              <RouteCard route={r} />
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <div className={styles.legend}>
        <div className={styles.legendItem}><span style={{ background: '#3ecf8e' }} />{t('difficulty_easy')}</div>
        <div className={styles.legendItem}><span style={{ background: '#f7c948' }} />{t('difficulty_medium')}</div>
        <div className={styles.legendItem}><span style={{ background: '#f76b6b' }} />{t('difficulty_hard')}</div>
        <div className={styles.legendItem}><span style={{ background: '#8b90a8' }} />—</div>
      </div>
      <div className={styles.count}>{t('map_routes_count', { count: withCoords.length })}</div>
    </div>
  );
}
