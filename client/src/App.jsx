import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Filters from './components/Filters';
import RouteCard from './components/RouteCard';
import MapView from './components/MapView';
import { UIAA_GRADES } from './components/GradeRangeFilter';
import { splitTitle } from './utils';
import styles from './App.module.css';

const SORT_FNS = {
  rating: (a, b) => (b.rating || 0) - (a.rating || 0),
  grade: (a, b) => (b.grade || '').localeCompare(a.grade || ''),
  length: (a, b) => (b.lengthM || 0) - (a.lengthM || 0),
  height: (a, b) => (b.heightM || 0) - (a.heightM || 0),
};

const DEFAULT_FILTERS = {
  query: '', difficulty: '', massif: 'Gardasee-Berge',
  wall: '', exposure: [], protection: '', gradeMin: '', gradeMax: '',
  sort: 'rating',
};

const LANGS = ['en', 'de', 'ua'];

function readFromURL() {
  const p = new URLSearchParams(location.search);
  return {
    query: p.get('q') || '',
    difficulty: p.get('difficulty') || '',
    // no 'massif' param = default Arco; 'massif=' (empty) = all regions
    massif: p.has('massif') ? (p.get('massif') || '') : 'Gardasee-Berge',
    wall: p.get('wall') || '',
    exposure: p.get('exposure') ? p.get('exposure').split(',') : [],
    protection: p.get('protection') || '',
    gradeMin: p.get('gmin') || '',
    gradeMax: p.get('gmax') || '',
    sort: p.get('sort') || 'rating',
  };
}

function writeToURL(filters, view, lang) {
  const p = new URLSearchParams();
  if (lang !== 'en') p.set('lang', lang);
  if (filters.query) p.set('q', filters.query);
  if (filters.massif !== 'Gardasee-Berge') p.set('massif', filters.massif); // '' = all regions
  if (filters.wall) p.set('wall', filters.wall);
  if (filters.difficulty) p.set('difficulty', filters.difficulty);
  if (filters.protection) p.set('protection', filters.protection);
  if (filters.exposure.length) p.set('exposure', filters.exposure.join(','));
  if (filters.gradeMin) p.set('gmin', filters.gradeMin);
  if (filters.gradeMax) p.set('gmax', filters.gradeMax);
  if (filters.sort !== 'rating') p.set('sort', filters.sort);
  if (view !== 'grid') p.set('view', view);
  const qs = p.toString();
  history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
}

function matchesQuery(route, q) {
  if (!q) return true;
  const name = route.routeName || splitTitle(route.title).routeName;
  return name?.toLowerCase().includes(q.toLowerCase());
}

export default function App() {
  const { t, i18n } = useTranslation();
  const [routes, setRoutes] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | loading | error
  const [view, setView] = useState(
    () => new URLSearchParams(location.search).get('view') === 'map' ? 'map' : 'grid'
  );
  const [filters, setFilters] = useState(readFromURL);

  useEffect(() => { fetchRoutes(); }, []);

  useEffect(() => {
    writeToURL(filters, view, i18n.language);
  }, [filters, view, i18n.language]);

  async function fetchRoutes() {
    setStatus('loading');
    try {
      const res = await fetch(import.meta.env.VITE_API_URL ?? `${import.meta.env.BASE_URL}routes.json`);
      const { routes } = await res.json();
      setRoutes(routes);
      setStatus('idle');
    } catch {
      setStatus('error');
    }
  }

  const massifs = useMemo(() => {
    const set = new Set(routes.map((r) => r.massif).filter(Boolean));
    return [...set].sort().filter((m) => m !== 'Keine Angabe');
  }, [routes]);

  const walls = useMemo(() => {
    const set = new Set(
      routes
        .filter((r) => !filters.massif || r.massif === filters.massif)
        .map((r) => r.wallName || splitTitle(r.title).wallName)
        .filter(Boolean)
    );
    return [...set].sort();
  }, [routes, filters.massif]);

  const grades = useMemo(() => {
    const normalize = (g) => g?.split('/')[0].trim();
    const set = new Set(routes.map((r) => normalize(r.grade)).filter(Boolean));
    return UIAA_GRADES.filter((g) => set.has(g));
  }, [routes]);

  const filtered = useMemo(() => {
    return routes
      .filter((r) => matchesQuery(r, filters.query))
      .filter((r) => !filters.difficulty || r.difficultyLevel === filters.difficulty)
      .filter((r) => !filters.massif || r.massif === filters.massif)
      .filter((r) => !filters.wall || (r.wallName || splitTitle(r.title).wallName) === filters.wall)
      .filter((r) => {
        if (!filters.exposure.length) return true;
        const routeDirs = (r.exposure || '').split(',').map((s) => s.trim());
        return filters.exposure.some((dir) => routeDirs.includes(dir));
      })
      .filter((r) => !filters.protection || r.protection === filters.protection)
      .filter((r) => {
        if (!filters.gradeMin && !filters.gradeMax) return true;
        const normalize = (g) => g?.split('/')[0].trim();
        const idx = UIAA_GRADES.indexOf(normalize(r.grade));
        if (idx === -1) return false;
        const minIdx = filters.gradeMin ? UIAA_GRADES.indexOf(filters.gradeMin) : 0;
        const maxIdx = filters.gradeMax ? UIAA_GRADES.indexOf(filters.gradeMax) : UIAA_GRADES.length - 1;
        return idx >= minIdx && idx <= maxIdx;
      })
      .sort(SORT_FNS[filters.sort] || SORT_FNS.rating);
  }, [routes, filters]);

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <h1 className={styles.title}>
            <button className={styles.logo} onClick={() => setFilters(DEFAULT_FILTERS)}>
              🧗 Alps Multi-pitch Routes
            </button>
          </h1>
          <div className={styles.langSwitcher}>
            {LANGS.map((lang) => (
              <button
                key={lang}
                className={`${styles.langBtn} ${i18n.language === lang ? styles.langActive : ''}`}
                onClick={() => i18n.changeLanguage(lang)}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <Filters
          filters={filters}
          onChange={(next) => {
            if (next.massif !== filters.massif) next = { ...next, wall: '' };
            setFilters(next);
          }}
          counts={filtered.length}
          massifs={massifs}
          walls={walls}
          grades={grades}
          view={view}
          onViewChange={setView}
        />

        {status === 'loading' && <p className={styles.info}>{t('loading')}</p>}
        {status === 'error' && <p className={styles.error}>{t('error_server')}</p>}
        {status === 'idle' && routes.length === 0 && (
          <p className={styles.info}>{t('no_routes_yet')}</p>
        )}

        {filtered.length > 0 && view === 'grid' && (
          <div className={styles.grid}>
            {filtered.map((r) => (
              <RouteCard key={r.slug} route={r} />
            ))}
          </div>
        )}

        {view === 'map' && <MapView routes={filtered} />}

        {routes.length > 0 && filtered.length === 0 && (
          <p className={styles.info}>{t('no_routes_match')}</p>
        )}
      </main>
    </div>
  );
}
