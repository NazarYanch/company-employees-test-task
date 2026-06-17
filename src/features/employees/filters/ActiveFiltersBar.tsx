import { Button, Chip, Stack, Typography } from '@mui/material';
import type { EmployeeFilters, FilterKey } from './useEmployeeFilters';

interface ActiveFiltersBarProps {
  filters: EmployeeFilters;
  hasActiveFilters: boolean;
  onRemove: (key: FilterKey) => void;
  onReset: () => void;
}

export const ActiveFiltersBar = ({
  filters,
  hasActiveFilters,
  onRemove,
  onReset,
}: ActiveFiltersBarProps) => {
  if (!hasActiveFilters) {
    return null;
  }

  return (
    <Stack
      direction="row"
      spacing={1}
      useFlexGap
      flexWrap="wrap"
      alignItems="center"
      sx={{ mb: 2 }}
    >
      <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>
        Active filters:
      </Typography>

      {filters.search && (
        <Chip
          label={`Search: "${filters.search}"`}
          onDelete={() => onRemove('search')}
          variant="outlined"
        />
      )}

      {filters.role && (
        <Chip
          label={`Role: ${filters.role}`}
          onDelete={() => onRemove('role')}
          variant="outlined"
        />
      )}

      {filters.departments.length > 0 && (
        <Chip
          label={`Department: ${filters.departments.join(', ')}`}
          onDelete={() => onRemove('departments')}
          variant="outlined"
        />
      )}

      <Button size="small" color="inherit" onClick={onReset}>
        Reset all filters
      </Button>
    </Stack>
  );
};
