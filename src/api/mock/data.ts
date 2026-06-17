import { faker } from '@faker-js/faker';
import { DEPARTMENTS, ROLES, type Employee } from '../../features/employees/types';

const EMPLOYEE_COUNT = 110;

const generateEmployees = (count: number): Employee[] => {
  faker.seed(123);

  return Array.from({ length: count }, (_, index) => {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();

    return {
      id: index + 1,
      firstName,
      lastName,
      email: faker.internet.email({ firstName, lastName }).toLowerCase(),
      role: faker.helpers.arrayElement(ROLES),
      department: faker.helpers.arrayElement(DEPARTMENTS),
    };
  });
};

export const ALL_EMPLOYEES: readonly Employee[] = generateEmployees(EMPLOYEE_COUNT);
