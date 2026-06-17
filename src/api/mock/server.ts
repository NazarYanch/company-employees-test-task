import MockAdapter from 'axios-mock-adapter';
import { http } from '../http';
import { ALL_EMPLOYEES } from './data';
import { applyFilters, applySort, paginate } from './query';
import {
  DEPARTMENTS,
  ROLES,
  type Department,
  type Employee,
  type Role,
} from '../../features/employees/types';
import type { EmployeesQuery, Paginated, SortField, SortOrder } from '../../shared/types/api';

const isRole = (value: unknown): value is Role => ROLES.some((role) => role === value);

const isDepartment = (value: unknown): value is Department =>
  DEPARTMENTS.some((department) => department === value);

const toNumber = (value: unknown, fallback: number): number => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
};

const parseDepartments = (value: unknown): Department[] | null => {
  const list = Array.isArray(value) ? value : String(value ?? '').split(',');
  const parsed = list.filter(isDepartment);
  return parsed.length > 0 ? parsed : null;
};

const parseQuery = (rawParams: Record<string, unknown>): EmployeesQuery => {
  const sortField: SortField | null =
    rawParams.sortField === 'role' || rawParams.sortField === 'department'
      ? rawParams.sortField
      : null;
  const sortOrder: SortOrder | null =
    rawParams.sortOrder === 'asc' || rawParams.sortOrder === 'desc' ? rawParams.sortOrder : null;
  const search = rawParams.search ? String(rawParams.search) : null;

  return {
    page: Math.max(0, toNumber(rawParams.page, 0)),
    pageSize: toNumber(rawParams.pageSize, 10),
    sortField,
    sortOrder,
    search,
    role: isRole(rawParams.role) ? rawParams.role : null,
    departments: parseDepartments(rawParams.departments),
  };
};

let initialized = false;

export const setupMockServer = (): void => {
  if (initialized) {
    return;
  }
  initialized = true;

  const mock = new MockAdapter(http, { delayResponse: 400 });

  mock.onGet('/employees').reply((config) => {
    const query = parseQuery(config.params ?? {});

    const filtered = applyFilters(ALL_EMPLOYEES, query);
    const sorted = applySort(filtered, query.sortField, query.sortOrder);
    const { slice, total } = paginate(sorted, query.page, query.pageSize);

    const body: Paginated<Employee> = {
      data: slice,
      total,
      page: query.page,
      pageSize: query.pageSize,
    };

    return [200, body];
  });
};
