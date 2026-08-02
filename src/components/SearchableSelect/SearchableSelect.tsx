import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X } from 'lucide-react';
import './SearchableSelect.css';

interface Option {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: Option[];
  placeholder?: string;
  allowCustom?: boolean;
  clearable?: boolean;
  className?: string;
  id?: string;
  onBlur?: () => void;
  disabled?: boolean;
}

export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  allowCustom = false,
  clearable = true,
  className = '',
  id,
  onBlur,
  disabled = false,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  );

  const handleOptionClick = useCallback((opt: Option) => {
    onChange(opt.value);
    setSearch(opt.label);
    setIsOpen(false);
  }, [onChange]);

  const confirmSelection = useCallback(() => {
    const currentFiltered = options.filter((opt) =>
      opt.label.toLowerCase().includes(search.toLowerCase())
    );
    if (currentFiltered.length > 0 && highlightedIndex >= 0 && highlightedIndex < currentFiltered.length) {
      handleOptionClick(currentFiltered[highlightedIndex]);
    } else if (allowCustom) {
      onChange(search);
      setIsOpen(false);
    } else {
      const selectedOpt = options.find((opt) => opt.value === value);
      setSearch(selectedOpt ? selectedOpt.label : '');
      setIsOpen(false);
    }
  }, [highlightedIndex, allowCustom, onChange, search, options, value, handleOptionClick]);

  // Sync display search query with selected value
  useEffect(() => {
    if (!isOpen) {
      const selectedOpt = options.find((opt) => opt.value === value);
      setSearch(selectedOpt ? selectedOpt.label : value);
    }
  }, [value, options, isOpen]);

  // Reset highlight index when search queries change
  useEffect(() => {
    if (search === '') {
      const idx = options.findIndex((opt) => opt.value === value);
      setHighlightedIndex(idx !== -1 ? idx : 0);
    } else {
      setHighlightedIndex(0);
    }
  }, [search, options, value]);

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (!isOpen) return;

      const target = event.target as Node;

      // Skip if the target was unmounted from the DOM before checking
      if (!document.body.contains(target)) {
        return;
      }

      if (wrapperRef.current && !wrapperRef.current.contains(target)) {
        confirmSelection();
        if (onBlur) onBlur();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen, confirmSelection, onBlur]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    if (allowCustom) {
      onChange(val);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter') {
        setIsOpen(true);
        e.preventDefault();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < filteredOptions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      confirmSelection();
    } else if (e.key === 'Tab') {
      confirmSelection();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      if (!allowCustom) {
        const selectedOpt = options.find((opt) => opt.value === value);
        setSearch(selectedOpt ? selectedOpt.label : '');
      } else {
        onChange(search);
      }
    }
  };

  return (
    <div className={`searchable-select-wrapper ${className}`} ref={wrapperRef} id={id}>
      <input
        type="text"
        className="form-control searchable-select-input"
        placeholder={placeholder}
        value={search}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        onFocus={() => {
          if (disabled) return;
          setIsOpen(true);
          // Clear input on focus to allow the user to view all options
          setSearch('');
        }}
        onBlur={() => {
          if (!isOpen && onBlur) onBlur();
        }}
      />
      {clearable && !disabled && (!!value || !!search) && (
        <button
          type="button"
          className="searchable-select-clear-btn"
          onClick={(e) => {
            e.stopPropagation();
            onChange('');
            setSearch('');
            setIsOpen(false);
            if (onBlur) onBlur();
          }}
          aria-label="Clear selection"
          tabIndex={-1}
        >
          <X className="searchable-select-clear-icon" />
        </button>
      )}
      {isOpen && (
        <ul className="searchable-select-dropdown">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt, index) => (
              <li
                key={opt.value}
                className={`searchable-select-item ${opt.value === value ? 'selected' : ''} ${index === highlightedIndex ? 'highlighted' : ''}`}
                onClick={() => handleOptionClick(opt)}
                onMouseEnter={() => setHighlightedIndex(index)}
              >
                {opt.label}
              </li>
            ))
          ) : (
            allowCustom ? (
              <li
                className="searchable-select-item custom-value"
                onClick={() => {
                  onChange(search);
                  setIsOpen(false);
                }}
              >
                Use custom: "{search}"
              </li>
            ) : (
              <li className="searchable-select-no-results">No options found</li>
            )
          )}
        </ul>
      )}
    </div>
  );
}
