import { describe, expect, it } from 'vitest';
import { applyFilters, applySort, paginate } from './query';
import type { Employee } from '../../features/employees/types';

const rows: Employee[] = [
  {
    id: 1,
    firstName: 'Alice',
    lastName: 'Stone',
    email: 'alice@acme.io',
    role: 'Admin',
    department: 'Engineering',
  },
  {
    id: 2,
    firstName: 'Bob',
    lastName: 'Reed',
    email: 'bob@acme.io',
    role: 'Manager',
    department: 'Sales',
  },
  {
    id: 3,
    firstName: 'Carol',
    lastName: 'Diaz',
    email: 'carol@acme.io',
    role: 'Developer',
    department: 'Engineering',
  },
  {
    id: 4,
    firstName: 'Dave',
    lastName: 'Cole',
    email: 'dave@acme.io',
    role: 'Manager',
    department: 'Finance',
  },
  {
    id: 5,
    firstName: 'Eve',
    lastName: 'Stone',
    email: 'eve@globex.io',
    role: 'Developer',
    department: 'Marketing',
  },
];

describe('applyFilters', () => {
  it('returns all rows when there are no filters', () => {
    expect(applyFilters(rows, {})).toHaveLength(rows.length);
  });

  it('matches a case-insensitive substring across all columns', () => {
    expect(applyFilters(rows, { search: 'stone' }).map((r) => r.id)).toEqual([1, 5]);
    expect(applyFilters(rows, { search: 'GLOBEX' }).map((r) => r.id)).toEqual([5]);
    expect(applyFilters(rows, { search: '3' }).map((r) => r.id)).toEqual([3]);
    expect(applyFilters(rows, { search: 'manager' }).map((r) => r.id)).toEqual([2, 4]);
  });

  it('filters by role', () => {
    expect(applyFilters(rows, { role: 'Developer' }).map((r) => r.id)).toEqual([3, 5]);
  });

  it('filters by membership in the selected departments', () => {
    expect(
      applyFilters(rows, { departments: ['Engineering', 'Finance'] }).map((r) => r.id),
    ).toEqual([1, 3, 4]);
  });

  it('an empty departments array does not narrow the result', () => {
    expect(applyFilters(rows, { departments: [] })).toHaveLength(rows.length);
  });

  it('combines criteria with AND', () => {
    expect(
      applyFilters(rows, { role: 'Developer', departments: ['Engineering'] }).map((r) => r.id),
    ).toEqual([3]);
  });

  it('does not mutate the input array', () => {
    const snapshot = [...rows];
    applyFilters(rows, { search: 'stone' });
    expect(rows).toEqual(snapshot);
  });
});

describe('applySort', () => {
  it('keeps the order when no sort field is set', () => {
    expect(applySort(rows, null, 'asc').map((r) => r.id)).toEqual([1, 2, 3, 4, 5]);
  });

  it('sorts by role ascending', () => {
    const roles = applySort(rows, 'role', 'asc').map((r) => r.role);
    expect(roles).toEqual(['Admin', 'Developer', 'Developer', 'Manager', 'Manager']);
  });

  it('sorts by department descending', () => {
    const depts = applySort(rows, 'department', 'desc').map((r) => r.department);
    expect(depts).toEqual(['Sales', 'Marketing', 'Finance', 'Engineering', 'Engineering']);
  });

  it('is stable: equal elements keep their relative order', () => {
    const managers = applySort(rows, 'role', 'asc')
      .filter((r) => r.role === 'Manager')
      .map((r) => r.id);
    expect(managers).toEqual([2, 4]);
  });
});

describe('paginate', () => {
  it('returns the page slice and the total count', () => {
    expect(paginate(rows, 0, 2)).toEqual({ slice: [rows[0], rows[1]], total: 5 });
    expect(paginate(rows, 1, 2)).toEqual({ slice: [rows[2], rows[3]], total: 5 });
  });

  it('handles the last partial page', () => {
    expect(paginate(rows, 2, 2)).toEqual({ slice: [rows[4]], total: 5 });
  });

  it('returns an empty slice for an out-of-range page, total unchanged', () => {
    expect(paginate(rows, 5, 2)).toEqual({ slice: [], total: 5 });
  });
});
