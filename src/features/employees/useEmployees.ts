import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getEmployees } from '../../api/employeesApi';
import type { EmployeesQuery } from '../../shared/types/api';

export const useEmployees = (query: EmployeesQuery) =>
  useQuery({
    queryKey: ['employees', query],
    queryFn: () => getEmployees(query),
    placeholderData: keepPreviousData,
  });
