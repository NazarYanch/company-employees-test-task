import { http } from './http';
import type { Employee } from '../features/employees/types';
import type { EmployeesQuery, Paginated } from '../shared/types/api';

export const getEmployees = async (query: EmployeesQuery): Promise<Paginated<Employee>> => {
  const response = await http.get<Paginated<Employee>>('/employees', {
    params: {
      page: query.page,
      pageSize: query.pageSize,
      ...(query.sortField && { sortField: query.sortField }),
      ...(query.sortOrder && { sortOrder: query.sortOrder }),
      ...(query.search && { search: query.search }),
      ...(query.role && { role: query.role }),
      ...(query.departments?.length && { departments: query.departments }),
    },
  });

  return response.data;
};
