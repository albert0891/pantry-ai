'use client';

import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { toggleInSet } from '@/lib/selection/toggleInSet';
import { cn } from '@/lib/utils';

interface RecipeChecklistProps {
  items: string[];
  /** Numbered rows are cooking steps; the others are ingredients. */
  isNumbered?: boolean;
  className?: string;
}

/**
 * A recipe list whose rows can be ticked off while cooking. The whole row is the touch target.
 * Ticks live only as long as the list is on screen, so a recipe always opens fresh.
 */
export function RecipeChecklist({ items, isNumbered = false, className }: RecipeChecklistProps) {
  // Rows are tracked by index because a recipe can list the same text twice.
  const [doneRows, setDoneRows] = useState<ReadonlySet<number>>(new Set());
  const List = isNumbered ? 'ol' : 'ul';

  return (
    // Safari stops announcing a list once its markers are removed; the explicit role keeps it.
    <List role="list" className={cn('text-stone-700', className)}>
      {items.map((item, index) => {
        const isDone = doneRows.has(index);
        const marker = isNumbered ? index + 1 : null;

        return (
          <li key={index}>
            <label className="relative flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
              <input
                type="checkbox"
                checked={isDone}
                onChange={() => setDoneRows((prev) => toggleInSet(prev, index))}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center border-2 text-xs font-bold transition-colors peer-focus-visible:ring-3 peer-focus-visible:ring-amber-600/50',
                  isNumbered ? 'rounded-full' : 'rounded-md',
                  isDone
                    ? 'border-amber-700 bg-amber-700 text-white'
                    : 'border-stone-400 bg-white text-stone-700',
                )}
              >
                {isDone ? <Check size={16} strokeWidth={3} /> : marker}
              </span>
              <span
                className={cn(
                  'min-w-0 flex-1 leading-6 break-words transition-colors',
                  isDone && 'text-stone-500 line-through',
                )}
              >
                {isNumbered && <span className="sr-only">{`Step ${index + 1}: `}</span>}
                {item}
              </span>
            </label>
          </li>
        );
      })}
    </List>
  );
}
