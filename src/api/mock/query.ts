import type { Employee } from '../../features/employees/types';
import type { EmployeeFilterCriteria, SortField, SortOrder } from '../../shared/types/api';

const matchesSearch = (employee: Employee, term: string): boolean => {
  const haystack = [
    String(employee.id),
    employee.firstName,
    employee.lastName,
    employee.email,
    employee.role,
    employee.department,
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(term);
};

export const applyFilters = (
  rows: readonly Employee[],
  criteria: EmployeeFilterCriteria,
): Employee[] => {
  const term = criteria.search?.trim().toLowerCase();
  const departments = criteria.departments;

  return rows.filter((employee) => {
    if (term && !matchesSearch(employee, term)) {
      return false;
    }
    if (criteria.role && employee.role !== criteria.role) {
      return false;
    }
    if (departments && departments.length > 0 && !departments.includes(employee.department)) {
      return false;
    }
    return true;
  });
};

export const applySort = (
  rows: readonly Employee[],
  field: SortField | null,
  order: SortOrder | null,
): Employee[] => {
  if (!field) {
    return [...rows];
  }

  const direction = order === 'desc' ? -1 : 1;

  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => {
      const cmp = a.row[field].localeCompare(b.row[field]);
      return cmp !== 0 ? cmp * direction : a.index - b.index;
    })
    .map((entry) => entry.row);
};

export const paginate = <T>(
  rows: readonly T[],
  page: number,
  pageSize: number,
): { slice: T[]; total: number } => {
  const start = page * pageSize;
  return {
    slice: rows.slice(start, start + pageSize),
    total: rows.length,
  };
};
