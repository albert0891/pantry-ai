'use client';

import { PantryItem } from '@/hooks/usePantry';
import React from 'react';
import {
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  Edit,
  Trash2,
  ShoppingCart,
  MoreHorizontal,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { getCategoryDefinition } from '@/lib/constants/categories';
import {
  describeExpiry,
  ExpiryStatus,
  formatCalendarDate,
  getExpiryStatus,
} from '@/lib/dates/calendarDate';

interface PantryItemCardProps {
  item: PantryItem;
  colId: string;
  isSelected: boolean;
  onToggleSelection: (id: string) => void;
  onMove: (id: string, amount: number, targetState: string) => void;
  onEdit: (item: PantryItem) => void;
  onDelete: (id: string) => void;
}

import { ConfirmDialog } from '@/components/ui/confirm-dialog';

const SELECTED_CARD_STYLE = 'border-amber-400 bg-amber-50';

// Warning colors are kept for items that need attention, so they still stand out.
const EXPIRY_STYLES: Record<ExpiryStatus, { card: string; text: string }> = {
  EXPIRED: { card: 'border-rose-300 bg-rose-50', text: 'text-rose-700' },
  TODAY: { card: 'border-rose-300 bg-rose-50', text: 'text-rose-700' },
  SOON: { card: 'border-amber-300 bg-amber-50', text: 'text-amber-800' },
  OK: { card: 'border-stone-200 hover:border-stone-300 bg-white', text: 'text-stone-500' },
};

export function PantryItemCard({
  item,
  colId,
  isSelected,
  onToggleSelection,
  onMove,
  onEdit,
  onDelete,
}: PantryItemCardProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);

  const expiryStatus =
    item.expiryDate && colId === 'IN_PANTRY' ? getExpiryStatus(item.expiryDate) : 'OK';
  const categoryDef = getCategoryDefinition(item.category);
  const expiryStyle = EXPIRY_STYLES[expiryStatus];
  const isExpiryUrgent = expiryStatus !== 'OK';
  const expiryDateText = item.expiryDate ? formatCalendarDate(item.expiryDate) : '';

  return (
    <div
      className={`relative flex flex-col p-5 rounded-2xl transition-all duration-200 ease-out border ${
        isSelected ? 'shadow-md z-10' : 'shadow-sm hover:shadow-md'
      } ${isSelected ? SELECTED_CARD_STYLE : expiryStyle.card}`}
    >
      <div className="flex justify-between items-start gap-3">
        <div className="flex items-start gap-3">
          <Checkbox
            checked={isSelected}
            onCheckedChange={() => onToggleSelection(item.id)}
            aria-label={`Select ${item.name}`}
            className="mt-1 w-5 h-5 border-2 border-stone-300 data-[state=checked]:bg-amber-700 data-[state=checked]:border-amber-700 rounded-md transition-colors cursor-pointer bg-white"
          />
          <div>
            <h3 className="font-bold leading-tight text-stone-800 text-lg">{item.name}</h3>
            <p className="text-sm font-medium text-stone-500 mt-1">Qty: {item.quantity}</p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shadow-none ${categoryDef.badgeColor}`}
        >
          {categoryDef.icon} {categoryDef.name}
        </Badge>
      </div>

      {/* Below the row above, not inside it, so the badge does not take its width on phones. */}
      {item.expiryDate && (
        <p className={`mt-1 pl-8 text-xs font-bold ${expiryStyle.text}`}>
          {isExpiryUrgent ? describeExpiry(item.expiryDate) : 'Exp:'}{' '}
          <span className="whitespace-nowrap">
            {isExpiryUrgent ? `(${expiryDateText})` : expiryDateText}
          </span>
        </p>
      )}

      <div className="flex justify-between items-center pt-4 border-t border-stone-100 mt-4">
        <div className="flex gap-1">
          {colId === 'IN_PANTRY' && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors"
                onClick={() => onMove(item.id, item.quantity, 'TO_BUY')}
                title="Return All to To Buy"
                aria-label={`Return all ${item.name} to To Buy`}
              >
                <ChevronsLeft size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors"
                onClick={() => onMove(item.id, item.quantity, 'CONSUMED')}
                title="Consume All"
                aria-label={`Consume all ${item.name}`}
              >
                <ChevronsRight size={16} />
              </Button>
            </>
          )}

          {colId === 'CONSUMED' && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors"
                onClick={() => onMove(item.id, item.quantity, 'IN_PANTRY')}
                title="Move All back to In Pantry"
                aria-label={`Move all ${item.name} back to In Pantry`}
              >
                <ChevronsLeft size={16} />
              </Button>
            </>
          )}

          {colId === 'TO_BUY' && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors"
                onClick={() => onMove(item.id, item.quantity, 'IN_PANTRY')}
                title="Move All to In Pantry"
                aria-label={`Move all ${item.name} to In Pantry`}
              >
                <ChevronsRight size={16} />
              </Button>
            </>
          )}
        </div>

        <div className="flex gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger
              className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium h-8 w-8 text-stone-400 hover:text-stone-800 hover:bg-stone-100 rounded-full transition-colors outline-none"
              aria-label={`More actions for ${item.name}`}
            >
              <MoreHorizontal size={16} />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-48 bg-white border-stone-200 shadow-lg rounded-xl p-1.5"
            >
              {colId === 'IN_PANTRY' && (
                <>
                  <DropdownMenuItem
                    onClick={() => onMove(item.id, 1, 'TO_BUY')}
                    className="cursor-pointer font-medium text-stone-600 focus:bg-stone-100 rounded-md"
                  >
                    <ChevronLeft className="mr-2 h-4 w-4 text-stone-400" />
                    <span>Return 1 to To Buy</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onMove(item.id, 1, 'CONSUMED')}
                    className="cursor-pointer font-medium text-stone-600 focus:bg-stone-100 rounded-md"
                  >
                    <ChevronRight className="mr-2 h-4 w-4 text-stone-400" />
                    <span>Consume 1</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-stone-100 my-1" />
                </>
              )}

              {colId === 'CONSUMED' && (
                <>
                  <DropdownMenuItem
                    onClick={() => onMove(item.id, 1, 'IN_PANTRY')}
                    className="cursor-pointer font-medium text-stone-600 focus:bg-stone-100 rounded-md"
                  >
                    <ChevronLeft className="mr-2 h-4 w-4 text-stone-400" />
                    <span>Move 1 back to In Pantry</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onMove(item.id, item.quantity, 'TO_BUY')}
                    className="cursor-pointer font-medium text-stone-600 focus:bg-stone-100 rounded-md"
                  >
                    <ShoppingCart className="mr-2 h-4 w-4 text-stone-400" />
                    <span>Move to To Buy</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-stone-100 my-1" />
                </>
              )}

              {colId === 'TO_BUY' && (
                <>
                  <DropdownMenuItem
                    onClick={() => onMove(item.id, 1, 'IN_PANTRY')}
                    className="cursor-pointer font-medium text-stone-600 focus:bg-stone-100 rounded-md"
                  >
                    <ChevronRight className="mr-2 h-4 w-4 text-stone-400" />
                    <span>Move 1 to In Pantry</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-stone-100 my-1" />
                </>
              )}

              <DropdownMenuItem
                onClick={() => onEdit(item)}
                className="cursor-pointer font-medium text-stone-600 focus:bg-stone-100 rounded-md"
              >
                <Edit className="mr-2 h-4 w-4 text-stone-400" />
                <span>Edit Item</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => setIsDeleteDialogOpen(true)}
                className="cursor-pointer font-medium text-rose-600 focus:text-rose-700 focus:bg-rose-50 rounded-md"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Delete Item</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title={`Delete ${item.name}?`}
        description="Are you sure you want to delete this item? This action cannot be undone."
        onConfirm={() => onDelete(item.id)}
      />
    </div>
  );
}
