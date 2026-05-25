import { useTranslation } from 'react-i18next';
import styles from './GradeRangeFilter.module.css';

// Canonical UIAA order — used for both the selects and comparison in App.jsx
export const UIAA_GRADES = [
  '1', '2-', '2', '2+', '3-', '3', '3+', '4-', '4', '4+',
  '5-', '5', '5+', '6-', '6', '6+', '7-', '7', '7+',
  '8-', '8', '8+', '9-', '9', '9+', '10-', '10', '10+',
  '11-', '11', '11+', '12-', '12',
];

export default function GradeRangeFilter({ grades, min, max, onChange }) {
  const { t } = useTranslation();
  return (
    <div className={styles.wrap}>
      <span className={styles.label}>{t('grade_label')}</span>
      <select
        value={min}
        onChange={(e) => onChange(e.target.value, max)}
        className={styles.select}
      >
        <option value="">{t('grade_min')}</option>
        {grades.map((g) => (
          <option key={g} value={g}>{g}</option>
        ))}
      </select>
      <span className={styles.sep}>–</span>
      <select
        value={max}
        onChange={(e) => onChange(min, e.target.value)}
        className={styles.select}
      >
        <option value="">{t('grade_max')}</option>
        {grades.map((g) => (
          <option key={g} value={g}>{g}</option>
        ))}
      </select>
      {(min || max) && (
        <button className={styles.clear} onClick={() => onChange('', '')}>✕</button>
      )}
    </div>
  );
}
