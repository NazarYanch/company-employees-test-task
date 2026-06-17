import type { Department, Role } from '../../features/employees/types';

export type SortField = 'role' | 'department';
export type SortOrder = 'asc' | 'desc';

export interface EmployeeFilterCriteria {
  search?: string | null;
  role?: Role | null;
  departments?: Department[] | null;
}

export interface EmployeesQuery extends EmployeeFilterCriteria {
  page: number;
  pageSize: number;
  sortField: SortField | null;
  sortOrder: SortOrder | null;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
