import { useState } from 'react';
import { Alert, Box, Button, Container, Paper, Stack, Typography } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { DataGrid } from '@mui/x-data-grid';
import { columns } from './columns';
import { useEmployees } from './useEmployees';
import { useEmployeeFilters } from './filters/useEmployeeFilters';
import { FiltersModal } from './filters/FiltersModal';
import { ActiveFiltersBar } from './filters/ActiveFiltersBar';

const PAGE_SIZE_OPTIONS = [10, 20, 30];

export const EmployeesPage = () => {
  const {
    query,
    paginationModel,
    setPaginationModel,
    sortModel,
    setSortModel,
    filters,
    applyFilters,
    resetFilters,
    removeFilter,
    hasActiveFilters,
  } = useEmployeeFilters();

  const { data, isFetching, isError, refetch } = useEmployees(query);
  const [filtersOpen, setFiltersOpen] = useState(false);

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" component="h1">
            Company Employees
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<FilterListIcon />}
          onClick={() => setFiltersOpen(true)}
        >
          Filters
        </Button>
      </Stack>

      <ActiveFiltersBar
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onRemove={removeFilter}
        onReset={resetFilters}
      />

      {isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void refetch()}>
              Retry
            </Button>
          }
        >
          Failed to load employees.
        </Alert>
      ) : (
        <Paper variant="outlined" sx={{ width: '100%' }}>
          <DataGrid
            autoHeight
            rows={data?.data ?? []}
            rowCount={data?.total ?? 0}
            columns={columns}
            getRowId={(row) => row.id}
            loading={isFetching}
            paginationMode="server"
            sortingMode="server"
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            sortModel={sortModel}
            onSortModelChange={setSortModel}
            disableColumnFilter
            disableColumnMenu
            disableRowSelectionOnClick
            sx={{ border: 0, '--DataGrid-overlayHeight': '300px' }}
          />
        </Paper>
      )}

      <FiltersModal
        open={filtersOpen}
        initialFilters={filters}
        onApply={applyFilters}
        onClose={() => setFiltersOpen(false)}
      />
    </Container>
  );
};
