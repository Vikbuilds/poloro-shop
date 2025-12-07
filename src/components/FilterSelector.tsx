import { Film } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { FILTER_OPTIONS, FilterType } from '@/utils/polaroidFilters';
import { cn } from '@/lib/utils';

interface FilterSelectorProps {
  selectedFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

export const FilterSelector = ({ selectedFilter, onFilterChange }: FilterSelectorProps) => {
  const selectedOption = FILTER_OPTIONS.find(f => f.id === selectedFilter);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative bg-camera-body-light hover:bg-camera-body-light/80 border border-foreground/10"
          aria-label={`Select filter: ${selectedOption?.name || 'None'}`}
        >
          <Film className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
          {selectedFilter !== 'none' && (
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-accent rounded-full" aria-hidden="true" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {FILTER_OPTIONS.map((filter) => (
          <DropdownMenuItem
            key={filter.id}
            onClick={() => onFilterChange(filter.id)}
            className={cn(
              "cursor-pointer flex flex-col items-start gap-1 py-3",
              selectedFilter === filter.id && "bg-accent/10"
            )}
          >
            <div className="flex items-center gap-2 w-full">
              <span className="font-medium">{filter.name}</span>
              {selectedFilter === filter.id && (
                <span className="ml-auto text-accent">✓</span>
              )}
            </div>
            <span className="text-xs text-muted-foreground">
              {filter.description}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
