import styles from './SearchBar.module.css';

function SearchBar({ value, onChange }) {
  return (
    <div className={styles.wrapper}>
      <span className={styles.searchIcon} aria-hidden="true">🔍</span>
      <input
        type="text"
        className={styles.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Cari kota..."
        aria-label="Cari kota"
      />
      {value && (
        <button
          type="button"
          className={styles.clearBtn}
          onClick={() => onChange('')}
          aria-label="Hapus pencarian"
        >
          ✕
        </button>
      )}
    </div>
  );
}

export default SearchBar;
