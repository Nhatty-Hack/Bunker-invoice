import { useState, useRef, useEffect } from 'react';
import { getCustomers } from '../utils/storage';

export default function CustomerSearch({ value, onChange, placeholder }) {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    setQuery(value || '');
  }, [value]);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleChange(e) {
    const q = e.target.value;
    setQuery(q);
    onChange({ name: q });
    if (q.length > 0) {
      const customers = getCustomers();
      const filtered = customers.filter(c =>
        c.name.toLowerCase().includes(q.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 5));
      setOpen(filtered.length > 0);
    } else {
      setOpen(false);
    }
  }

  function handleSelect(customer) {
    setQuery(customer.name);
    onChange(customer);
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative">
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder={placeholder || 'Customer name'}
        className="w-full"
      />
      {open && (
        <div className="absolute z-50 top-full left-0 right-0 bg-dark-card border border-dark-border rounded-lg mt-1 shadow-xl max-h-48 overflow-y-auto">
          {suggestions.map((c, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSelect(c)}
              className="w-full text-left px-3 py-2 hover:bg-dark-border text-sm text-white"
            >
              <div className="font-medium">{c.name}</div>
              {c.phone && <div className="text-dark-muted text-xs">{c.phone}</div>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
