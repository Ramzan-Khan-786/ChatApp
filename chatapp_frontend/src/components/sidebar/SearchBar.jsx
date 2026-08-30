import { Search, X } from 'lucide-react';
import './SearchBar.css';

export function SearchBar({ value, onChange, placeholder = 'Search or start a new chat' }) {
  const handleClear = () => {
    onChange({ target: { value: '' } });
  };

  return (
    <div className="search-bar">
      <div className="search-bar__field">
        <span className="search-bar__icon">
          <Search size={16} />
        </span>
        <input
          type="text"
          className="search-bar__input"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
        />
        {value && (
          <button
            type="button"
            className="search-bar__clear"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

export default SearchBar;
