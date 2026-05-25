import { useState } from 'react';
import { UIAA_GRADES } from './GradeRangeFilter';
import styles from './PitchProfile.module.css';

function gradeToColor(grade) {
  if (!grade) return '#6b7280';
  const norm = grade.split('/')[0].trim();

  // UIAA grades
  const idx = UIAA_GRADES.indexOf(norm);
  if (idx !== -1) {
    if (idx <= 6)  return '#3ecf8e'; // 1–3+
    if (idx <= 12) return '#a8d44d'; // 4–5+
    if (idx <= 15) return '#f7c948'; // 6–6+
    if (idx <= 18) return '#ff8c42'; // 7–7+
    if (idx <= 24) return '#f76b6b'; // 8–9+
    return '#c44569';                // 10+
  }

  // French / numeric grades (6a, 7b+, 5c, etc.)
  const m = norm.match(/^(\d+)/);
  if (m) {
    const n = parseInt(m[1]);
    if (n <= 3) return '#3ecf8e';
    if (n <= 5) return '#a8d44d';
    if (n === 6) return '#f7c948';
    if (n === 7) return '#ff8c42';
    if (n === 8) return '#f76b6b';
    return '#c44569';
  }

  // Roman numerals (alpine trad)
  const roman = { I: 1, II: 3, III: 5, IV: 8, V: 11, VI: 14, VII: 17, VIII: 20 };
  const rm = norm.match(/^(VIII|VII|VI|IV|V?I{0,3})/i);
  if (rm) {
    const idx2 = roman[rm[1].toUpperCase()] ?? -1;
    if (idx2 <= 6)  return '#3ecf8e';
    if (idx2 <= 12) return '#a8d44d';
    if (idx2 <= 15) return '#f7c948';
    if (idx2 <= 18) return '#ff8c42';
    return '#f76b6b';
  }

  return '#6b7280'; // unknown
}

export default function PitchProfile({ pitches }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!pitches?.length) return null;

  const totalLen = pitches.reduce((s, p) => s + (p.length || 0), 0);
  const useProportional = totalLen > 0;

  return (
    <div className={styles.bar}>
      {pitches.map((p, i) => {
        const color = gradeToColor(p.grade);
        const width = useProportional
          ? `${((p.length || 0) / totalLen) * 100}%`
          : `${100 / pitches.length}%`;
        return (
          <div
            key={p.number ?? p.n ?? i}
            className={styles.segment}
            style={{ width, background: color }}
            onMouseEnter={() => setHoveredIdx(i)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {hoveredIdx === i && (
              <div className={styles.tooltip} style={{ background: color }}>
                <strong>{p.grade}</strong>
                {p.length > 0 && <span> / {p.length}m</span>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
