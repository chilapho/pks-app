import React, { useState, useEffect, useRef } from 'react';
import { MoreVertical } from 'lucide-react';
import './KebabMenu.css';

export interface KebabMenuItem {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'default' | 'danger';
}

interface KebabMenuProps {
  items: KebabMenuItem[];
}

export function KebabMenu({ items }: KebabMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (!isOpen) return;
      const target = event.target as Node;
      if (!document.body.contains(target)) {
        return;
      }
      if (menuRef.current && !menuRef.current.contains(target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="kebab-menu-wrapper" ref={menuRef}>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="kebab-trigger-btn"
        title="More actions"
      >
        <MoreVertical className="w-6 h-6 text-secondary" />
      </button>
      {isOpen && (
        <div className="kebab-dropdown">
          {items.map((item, index) => (
            <button
              key={index}
              onClick={() => {
                setIsOpen(false);
                item.onClick();
              }}
              disabled={item.disabled}
              className={`kebab-item ${item.variant === 'danger' ? 'delete-item' : ''}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
