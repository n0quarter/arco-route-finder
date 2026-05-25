import styles from './CompassFilter.module.css';

// Compass grid: 3×3, center is decorative
const GRID = [
  ['Nordwest', 'Nord',    'Nordost'],
  ['West',     null,      'Ost'    ],
  ['Südwest',  'Süd',     'Südost' ],
];

const LABELS = {
  Nord: 'N', Nordost: 'NO', Ost: 'O', Südost: 'SO',
  Süd: 'S', Südwest: 'SW', West: 'W', Nordwest: 'NW',
};

export default function CompassFilter({ selected, onChange, large }) {
  function toggle(dir) {
    if (selected.includes(dir)) {
      onChange(selected.filter((d) => d !== dir));
    } else {
      onChange([...selected, dir]);
    }
  }

  const compassClass = `${styles.compass} ${large ? styles.compassLarge : ''}`;
  const btnClass = (dir) =>
    [styles.btn, large && styles.btnLarge, selected.includes(dir) && styles.active]
      .filter(Boolean).join(' ');
  const centerClass = `${styles.center} ${large ? styles.centerLarge : ''}`;

  return (
    <div className={styles.wrap}>
      <div className={compassClass}>
        {GRID.map((row) =>
          row.map((dir) =>
            dir === null ? (
              <div key="center" className={centerClass}>◎</div>
            ) : (
              <button
                key={dir}
                className={btnClass(dir)}
                onClick={() => toggle(dir)}
                title={dir}
              >
                {LABELS[dir]}
              </button>
            )
          )
        )}
      </div>
      {selected.length > 0 && (
        <button className={styles.clear} onClick={() => onChange([])}>✕</button>
      )}
    </div>
  );
}
