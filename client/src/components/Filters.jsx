import { useTranslation } from 'react-i18next';
import styles from './Filters.module.css';
import CompassFilter from './CompassFilter';
import GradeRangeFilter from './GradeRangeFilter';

const MASSIF_LABELS = {
  'Gardasee-Berge': 'Arco Region',
  'Dolomiten': 'Dolomites',
  'Brenta-Gruppe': 'Brenta',
  'Ortler-Alpen': 'Ortler Alps',
  'Stubaier Alpen': 'Stubai Alps',
  'Zillertaler Alpen': 'Zillertal Alps',
  'Ötztaler Alpen': 'Ötztal Alps',
  'Sarntaler Alpen': 'Sarntaler Alps',
  'Rieserferner-Gruppe': 'Rieserferner',
  'Nonsberg-Gruppe': 'Nonsberg',
  'Fleimstaler Alpen': 'Fleims Valley',
};

export default function Filters({ filters, onChange, counts, massifs = [], walls = [], grades = [], view, onViewChange }) {
  const { t } = useTranslation();

  return (
    <div className={styles.filters}>

      {/* ── Exposure — hero filter ── */}
      <div className={styles.exposureSection}>
        <div className={styles.exposureHeader}>
          <span className={styles.exposureTitle}>{t('exposure_title')}</span>
          <span className={styles.exposureHint}>{t('exposure_hint')}</span>
        </div>
        <CompassFilter
          large
          selected={filters.exposure}
          onChange={(exposure) => onChange({ ...filters, exposure })}
        />
      </div>

      {/* ── Dropdowns ── */}
      <div className={styles.dropdownRow}>
        <select
          value={filters.massif}
          onChange={(e) => onChange({ ...filters, massif: e.target.value })}
        >
          <option value="">{t('all_regions')}</option>
          {massifs.map((m) => (
            <option key={m} value={m}>{MASSIF_LABELS[m] ?? m}</option>
          ))}
        </select>

        <select
          value={filters.wall}
          onChange={(e) => onChange({ ...filters, wall: e.target.value })}
          disabled={!walls.length}
        >
          <option value="">{t('all_walls')}</option>
          {walls.map((w) => (
            <option key={w} value={w}>{w}</option>
          ))}
        </select>

        {/* TODO: re-enable if needed
        <select value={filters.difficulty} onChange={(e) => onChange({ ...filters, difficulty: e.target.value })}>
          <option value="">{t('all_difficulties')}</option>
          <option value="Leicht">{t('difficulty_easy')}</option>
          <option value="Mittel">{t('difficulty_medium')}</option>
          <option value="Schwer">{t('difficulty_hard')}</option>
        </select>
        <select value={filters.protection} onChange={(e) => onChange({ ...filters, protection: e.target.value })}>
          <option value="">{t('all_protection')}</option>
          <option value="Sehr gut">{t('protection_very_good')}</option>
          <option value="Gut">{t('protection_good')}</option>
          <option value="Mittel">{t('protection_medium')}</option>
          <option value="Schlecht">{t('protection_poor')}</option>
          <option value="Alpin">{t('protection_alpine')}</option>
        </select>
        */}

        <GradeRangeFilter
          grades={grades}
          min={filters.gradeMin}
          max={filters.gradeMax}
          onChange={(gradeMin, gradeMax) => onChange({ ...filters, gradeMin, gradeMax })}
        />

        <select
          value={filters.sort}
          onChange={(e) => onChange({ ...filters, sort: e.target.value })}
        >
          <option value="rating">{t('sort_rating')}</option>
          <option value="grade">{t('sort_grade')}</option>
          <option value="length">{t('sort_length')}</option>
          <option value="height">{t('sort_height')}</option>
        </select>
      </div>

      {/* ── Search + meta ── */}
      <div className={styles.searchRow}>
        <input
          className={styles.search}
          type="search"
          placeholder={t('search_placeholder')}
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
        />
        <span className={styles.count}>{t('routes_count', { count: counts })}</span>
        <div className={styles.viewToggle}>
          <button
            className={`${styles.viewBtn} ${view === 'grid' ? styles.viewActive : ''}`}
            onClick={() => onViewChange('grid')}
            title="Grid view"
          >⊞</button>
          <button
            className={`${styles.viewBtn} ${view === 'map' ? styles.viewActive : ''}`}
            onClick={() => onViewChange('map')}
            title="Map view"
          >🗺</button>
        </div>
      </div>

    </div>
  );
}
