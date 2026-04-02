import { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getProducts } from '../utils/storage';
import { calcItemAmount } from '../utils/helpers';

export default function ItemRow({ item, onChange, onRemove }) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleDescChange(e) {
    const q = e.target.value;
    const updated = { ...item, description: q };
    if (q.length > 0) {
      const products = getProducts();
      const filtered = products.filter(p =>
        p.name.toLowerCase().includes(q.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 5));
      setOpen(filtered.length > 0);
    } else {
      setOpen(false);
    }
    onChange(updated);
  }

  function handleProductSelect(product) {
    const updated = {
      ...item,
      description: product.name,
      rate: product.price,
      amount: calcItemAmount(product.price, item.qty, item.discount)
    };
    onChange(updated);
    setOpen(false);
  }

  function handleField(field, value) {
    const updated = { ...item, [field]: value };
    updated.amount = calcItemAmount(
      field === 'rate' ? value : updated.rate,
      field === 'qty' ? value : updated.qty,
      field === 'discount' ? value : updated.discount
    );
    onChange(updated);
  }

  return (
    <tr ref={ref} className="border-b border-dark-border">
      <td className="py-2 px-2 relative">
        <input
          type="text"
          value={item.description}
          onChange={handleDescChange}
          placeholder="Item description"
          className="w-full text-sm"
        />
        {open && (
          <div className="absolute z-50 top-full left-0 right-0 bg-dark-card border border-dark-border rounded-lg mt-1 shadow-xl max-h-40 overflow-y-auto">
            {suggestions.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleProductSelect(p)}
                className="w-full text-left px-3 py-2 hover:bg-dark-border text-sm text-white"
              >
                <span>{p.name}</span>
                <span className="text-gold ml-2 text-xs">AED {parseFloat(p.price).toFixed(2)}</span>
              </button>
            ))}
          </div>
        )}
      </td>
      <td className="py-2 px-2">
        <input
          type="number"
          value={item.rate}
          onChange={e => handleField('rate', e.target.value)}
          placeholder="0.00"
          min="0"
          step="0.01"
          className="w-full text-sm"
        />
      </td>
      <td className="py-2 px-2">
        <input
          type="number"
          value={item.qty}
          onChange={e => handleField('qty', e.target.value)}
          placeholder="1"
          min="1"
          className="w-full text-sm"
        />
      </td>
      <td className="py-2 px-2">
        <input
          type="number"
          value={item.discount}
          onChange={e => handleField('discount', e.target.value)}
          placeholder="0"
          min="0"
          max="100"
          className="w-full text-sm"
        />
      </td>
      <td className="py-2 px-2 text-white font-semibold text-sm whitespace-nowrap">
        AED {parseFloat(item.amount || 0).toFixed(2)}
      </td>
      <td className="py-2 px-2">
        <button
          type="button"
          onClick={onRemove}
          className="text-dark-muted hover:text-red-400 transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </td>
    </tr>
  );
}
