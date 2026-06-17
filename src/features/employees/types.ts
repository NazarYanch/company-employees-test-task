export const ROLES = ['Admin', 'Manager', 'Developer', 'Designer', 'QA', 'HR'] as const;
export type Role = (typeof ROLES)[number];

export const DEPARTMENTS = [
  'Engineering',
  'Sales',
  'Marketing',
  'Finance',
  'Support',
  'Operations',
] as const;
export type Department = (typeof DEPARTMENTS)[number];

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  department: Department;
}
