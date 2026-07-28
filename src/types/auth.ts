import { Status } from './common';

export interface MockUser {
  id: string;
  firstName: string;
  lastName: string;
  identity: string;
  email: string;
  phone?: string;
  address?: string;
  sex: 'M' | 'F';
  birthDate: string;
  roleId: string;
  departmentId: string;
  branchId: string;
  status: Status;
  createdAt: string;
  password: string;
}

export interface SessionUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  identity: string;
  roleId: string;
  roleName: string;
  departmentId: string;
  departmentName: string;
  branchId: string;
  branchName: string;
  status: Status;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
