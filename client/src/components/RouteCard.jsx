import { useTranslation } from 'react-i18next';
import styles from './RouteCard.module.css';
import PitchProfile from './PitchProfile';
import { splitTitle } from '../utils'; // fallback for routes not in route_names.json

const DIFFICULTY_KEY = {
  Leicht: 'difficulty_easy',
  Mittel: 'difficulty_medium',
  Schwer: 'difficulty_hard',
  'Sehr schwer': 'difficulty_hard',
};

const DIFFICULTY_COLORS = {
  Leicht: '#3ecf8e',
  Mittel: '#f7c948',
  Schwer: '#f76b6b',
  'Sehr schwer': '#f76b6b',
};

const MASSIF_LABELS = {
  'Gardasee-Berge': 'Arco',
};

function Stars({ rating }) {
  if (!rating) return null;
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.4;
  return (
    <span className={styles.stars}>
      {'★'.repeat(full)}
      {half && '½'}
      {'☆'.repeat(5 - full - (half ? 1 : 0))}
    </span>
  );
}

export default function RouteCard({ route }) {
  const { t } = useTranslation();
  const diffColor = DIFFICULTY_COLORS[route.difficultyLevel] || '#8b90a8';

  function translateExposure(raw) {
    if (!raw) return null;
    return raw.split(',').map((d) => t(`dir_${d.trim()}`, d.trim())).join(', ');
  }
  const areaLabel = MASSIF_LABELS[route.massif] ?? route.massif ?? '—';
  // Prefer enriched names from server; fall back to naive title split
  const { routeName: fallbackName, wallName: fallbackWall } = splitTitle(route.title);
  const routeName = route.routeName ?? fallbackName;
  const wallName = route.wallName ?? fallbackWall;

  return (
    <div className={styles.card}>
      <div className={styles.body}>
        <div className={styles.header}>
          <h3 className={styles.title}>{routeName}</h3>
          <span className={styles.grade}>{route.grade}</span>
        </div>

        <div className={styles.meta}>
          <span className={styles.badge} style={{ color: diffColor }}>
            {DIFFICULTY_KEY[route.difficultyLevel]
              ? t(DIFFICULTY_KEY[route.difficultyLevel])
              : route.difficultyLevel}
          </span>
          {route.pitchCount > 0 && (
            <span className={styles.pill}>{route.pitchCount} SL</span>
          )}
          {route.lengthM && (
            <span className={styles.pill}>{route.lengthM} m</span>
          )}
          {route.heightM && (
            <span className={styles.pill}>{route.heightM} Hm</span>
          )}
        </div>

        <PitchProfile pitches={route.pitches} />

        <div className={styles.location}>
          📍 {areaLabel}{wallName && <span className={styles.wallPill}>{wallName}</span>}
        </div>

        {route.exposure && (
          <div className={styles.exposure}>
            ☀️ {translateExposure(route.exposure)}
          </div>
        )}

        <div className={styles.footer}>
          <Stars rating={route.rating} />
          {route.climbingTime && (
            <span className={styles.time}>⏱ {route.climbingTime}</span>
          )}
          <a href={route.url} target="_blank" rel="noreferrer" className={styles.sourceLink}>
            Bergsteigen ↗
          </a>
        </div>
      </div>
    </div>
  );
}
