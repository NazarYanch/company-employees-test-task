import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  Stack,
  TextField,
  type SelectChangeEvent,
} from '@mui/material';
import { DEPARTMENTS, ROLES, type Department, type Role } from '../types';
import { EMPTY_FILTERS, type EmployeeFilters } from './useEmployeeFilters';

interface FiltersModalProps {
  open: boolean;
  initialFilters: EmployeeFilters;
  onApply: (filters: EmployeeFilters) => void;
  onClose: () => void;
}

export const FiltersModal = ({ open, initialFilters, onApply, onClose }: FiltersModalProps) => {
  const [draft, setDraft] = useState<EmployeeFilters>(initialFilters);

  useEffect(() => {
    if (open) {
      setDraft(initialFilters);
    }
  }, [open, initialFilters]);

  const handleRoleChange = (event: SelectChangeEvent) => {
    setDraft((prev) => ({ ...prev, role: event.target.value as Role | '' }));
  };

  const handleDepartmentsChange = (event: SelectChangeEvent<Department[]>) => {
    const { value } = event.target;
    const departments = Array.isArray(value) ? value : (value.split(',') as Department[]);
    setDraft((prev) => ({ ...prev, departments }));
  };

  const handleApply = () => {
    onApply(draft);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Filters</DialogTitle>

      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          <TextField
            label="Search"
            placeholder="Across all columns…"
            value={draft.search}
            onChange={(event) => setDraft((prev) => ({ ...prev, search: event.target.value }))}
            fullWidth
            autoFocus
          />

          <FormControl fullWidth>
            <InputLabel id="filter-role-label">Role</InputLabel>
            <Select
              labelId="filter-role-label"
              label="Role"
              value={draft.role}
              onChange={handleRoleChange}
            >
              <MenuItem value="">
                <em>All</em>
              </MenuItem>
              {ROLES.map((role) => (
                <MenuItem key={role} value={role}>
                  {role}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="filter-dept-label">Department</InputLabel>
            <Select
              labelId="filter-dept-label"
              multiple
              value={draft.departments}
              onChange={handleDepartmentsChange}
              input={<OutlinedInput label="Department" />}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((value) => (
                    <Chip key={value} label={value} size="small" />
                  ))}
                </Box>
              )}
            >
              {DEPARTMENTS.map((department) => (
                <MenuItem key={department} value={department}>
                  {department}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, justifyContent: 'space-between' }}>
        <Button color="inherit" onClick={() => setDraft(EMPTY_FILTERS)}>
          Clear
        </Button>
        <Box>
          <Button color="inherit" onClick={onClose} sx={{ mr: 1 }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleApply}>
            Apply
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};
