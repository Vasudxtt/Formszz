import { useState, useEffect } from 'react';
import { IconSearch, IconClose } from './icons.jsx';

/**
 * Debounced search input with an icon and clear button.
 *
 * @param {{ value?: string, onSearch: (term: string) => void, placeholder?: string }} props
 */
export default function SearchBar({ value = '', onSearch, placeholder }) {
  const [term, setTerm] = useState(value);

  // Debounce so we don't fire a request on every keystroke.
  useEffect(() => {
    const handle = setTimeout(() => onSearch(term.trim()), 350);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term]);

  return (
    <div className="searchbar">
      <span className="searchbar__icon">
        <IconSearch width={18} height={18} />
      </span>
      <input
        type="text"
        className="searchbar__input"
        value={term}
        placeholder={placeholder || 'Search by name, course, or admission number'}
        onChange={(e) => setTerm(e.target.value)}
        aria-label="Search students"
      />
      {term && (
        <button
          type="button"
          className="searchbar__clear"
          onClick={() => setTerm('')}
          aria-label="Clear search"
        >
          <IconClose width={16} height={16} />
        </button>
      )}
    </div>
  );
}
