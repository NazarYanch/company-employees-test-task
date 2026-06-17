import type { GridColDef } from '@mui/x-data-grid';
import type { Employee } from './types';

export const columns: GridColDef<Employee>[] = [
  {
    field: 'id',
    headerName: 'ID',
    width: 80,
    sortable: false,
  },
  {
    field: 'fullName',
    headerName: 'Name',
    flex: 1,
    minWidth: 180,
    sortable: false,
    valueGetter: (_value, row) => `${row.firstName} ${row.lastName}`,
  },
  {
    field: 'email',
    headerName: 'Email',
    flex: 1,
    minWidth: 220,
    sortable: false,
  },
  {
    field: 'role',
    headerName: 'Role',
    width: 140,
    sortable: true,
  },
  {
    field: 'department',
    headerName: 'Department',
    width: 160,
    sortable: true,
  },
];
