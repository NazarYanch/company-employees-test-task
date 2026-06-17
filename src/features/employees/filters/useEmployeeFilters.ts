import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import { DEPARTMENTS, ROLES, type Department, type Role } from '../types';
import type { EmployeesQuery, SortField, SortOrder } from '../../../shared/types/api';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';

export interface EmployeeFilters {
  search: string;
  role: Role | '';
  departments: Department[];
}

export const EMPTY_FILTERS: EmployeeFilters = {
  search: '',
  role: '',
  departments: [],
};

const DEFAULT_PAGE_SIZE = 10;

export type FilterKey = 'search' | 'role' | 'departments';

interface FullState {
  pagination: GridPaginationModel;
  sort: GridSortModel;
  filters: EmployeeFilters;
}

const isRole = (value: string): value is Role => ROLES.some((role) => role === value);

const isDepartment = (value: string): value is Department =>
  DEPARTMENTS.some((department) => department === value);

const readStateFromUrl = (): FullState => {
  const params = new URLSearchParams(window.location.search);

  const page = Number(params.get('page'));
  const pageSize = Number(params.get('pageSize'));
  const sortField = params.get('sort');
  const sortOrder = params.get('order');
  const role = params.get('role') ?? '';
  const departments = (params.get('dept') ?? '')
    .split(',')
    .filter((value): value is Department => value.length > 0 && isDepartment(value));

  const sort: GridSortModel =
    (sortField === 'role' || sortField === 'department') &&
    (sortOrder === 'asc' || sortOrder === 'desc')
      ? [{ field: sortField, sort: sortOrder }]
      : [];

  return {
    pagination: {
      page: Number.isFinite(page) && page > 0 ? page : 0,
      pageSize: pageSize === 20 || pageSize === 30 ? pageSize : DEFAULT_PAGE_SIZE,
    },
    sort,
    filters: {
      search: params.get('q') ?? '',
      role: role && isRole(role) ? role : '',
      departments,
    },
  };
};

const serializeStateToUrl = (state: FullState): string => {
  const params = new URLSearchParams();
  const { pagination, sort, filters } = state;

  if (pagination.page > 0) {
    params.set('page', String(pagination.page));
  }
  if (pagination.pageSize !== DEFAULT_PAGE_SIZE) {
    params.set('pageSize', String(pagination.pageSize));
  }

  const activeSort = sort[0];
  if (activeSort?.sort) {
    params.set('sort', activeSort.field);
    params.set('order', activeSort.sort);
  }

  if (filters.search) {
    params.set('q', filters.search);
  }
  if (filters.role) {
    params.set('role', filters.role);
  }
  if (filters.departments.length > 0) {
    params.set('dept', filters.departments.join(','));
  }

  const qs = params.toString();
  return qs ? `?${qs}` : window.location.pathname;
};

export interface UseEmployeeFiltersResult {
  query: EmployeesQuery;
  paginationModel: GridPaginationModel;
  setPaginationModel: (model: GridPaginationModel) => void;
  sortModel: GridSortModel;
  setSortModel: (model: GridSortModel) => void;
  filters: EmployeeFilters;
  applyFilters: (next: EmployeeFilters) => void;
  resetFilters: () => void;
  removeFilter: (key: FilterKey) => void;
  hasActiveFilters: boolean;
}

export const useEmployeeFilters = (): UseEmployeeFiltersResult => {
  const initial = useMemo(readStateFromUrl, []);

  const [paginationModel, setPaginationModelRaw] = useState<GridPaginationModel>(
    initial.pagination,
  );
  const [sortModel, setSortModelRaw] = useState<GridSortModel>(initial.sort);
  const [filters, setFilters] = useState<EmployeeFilters>(initial.filters);

  const setSortModel = useCallback((model: GridSortModel) => {
    setSortModelRaw(model);
    setPaginationModelRaw((prev) => ({ ...prev, page: 0 }));
  }, []);

  const setPaginationModel = useCallback((model: GridPaginationModel) => {
    setPaginationModelRaw(model);
  }, []);

  const applyFilters = useCallback((next: EmployeeFilters) => {
    setFilters(next);
    setPaginationModelRaw((prev) => ({ ...prev, page: 0 }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setPaginationModelRaw((prev) => ({ ...prev, page: 0 }));
  }, []);

  const removeFilter = useCallback((key: FilterKey) => {
    setFilters((prev) => ({
      ...prev,
      ...(key === 'search' && { search: EMPTY_FILTERS.search }),
      ...(key === 'role' && { role: EMPTY_FILTERS.role }),
      ...(key === 'departments' && { departments: EMPTY_FILTERS.departments }),
    }));
    setPaginationModelRaw((prev) => ({ ...prev, page: 0 }));
  }, []);

  const debouncedState = useDebouncedValue<FullState>(
    { pagination: paginationModel, sort: sortModel, filters },
    300,
  );

  useEffect(() => {
    const next = serializeStateToUrl(debouncedState);
    if (next !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, '', next);
    }
  }, [debouncedState]);

  const query = useMemo<EmployeesQuery>(() => {
    const activeSort = sortModel[0];
    const sortField: SortField | null =
      activeSort && (activeSort.field === 'role' || activeSort.field === 'department')
        ? activeSort.field
        : null;
    const sortOrder: SortOrder | null =
      activeSort?.sort === 'asc' || activeSort?.sort === 'desc' ? activeSort.sort : null;

    return {
      page: paginationModel.page,
      pageSize: paginationModel.pageSize,
      sortField,
      sortOrder,
      search: filters.search || null,
      role: filters.role || null,
      departments: filters.departments.length > 0 ? filters.departments : null,
    };
  }, [paginationModel, sortModel, filters]);

  const hasActiveFilters =
    filters.search !== '' || filters.role !== '' || filters.departments.length > 0;

  return {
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
  };
};
