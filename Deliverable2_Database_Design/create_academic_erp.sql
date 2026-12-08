/*
  Academic ERP - Use Case 4.1 Department CRUD
  File    : create_academic_erp.sql
  Purpose : creates the database and the tables (columns, primary keys and
            unique keys only). Foreign keys and check constraints are added
            in alter_academic_erp.sql.
  Run order: create -> alter -> insert
  Target  : MySQL 8.x
*/

create database if not exists academic_erp
    character set utf8mb4
    collate utf8mb4_0900_ai_ci;

use academic_erp;

-- Roles used for RBAC (ADMIN, USER)
create table role(
    role_id     int auto_increment,
    role_name   varchar(20)  not null,
    constraint pk_role PRIMARY KEY (role_id),
    constraint uk_role_name UNIQUE (role_name)
);

-- Google accounts known to the application and the role granted to each
create table app_user(
    user_id     int auto_increment,
    email       varchar(100) not null,
    role_id     int          not null,
    created_at  timestamp    not null default current_timestamp,
    constraint pk_app_user PRIMARY KEY (user_id),
    constraint uk_app_user_email UNIQUE (email)
);

-- Use case 4.1: departments of the university (admin, accounts, ...)
create table departments(
    department_id int auto_increment,
    name          varchar(50) not null,
    capacity      int         not null,
    created_at    timestamp   not null default current_timestamp,
    updated_at    timestamp   not null default current_timestamp on update current_timestamp,
    constraint pk_departments PRIMARY KEY (department_id),
    constraint uk_departments_name UNIQUE (name)
);

-- Employees are created by use case 4.2; 4.1 only reads them to list the
-- employees of a department and to enforce capacity.
create table employees(
    employee_id     int auto_increment,
    first_name      varchar(50)  not null,
    last_name       varchar(50)  not null,
    email           varchar(100) not null,
    title           varchar(60),
    photograph_path varchar(255),
    department_id   int          not null,
    constraint pk_employees PRIMARY KEY (employee_id),
    constraint uk_employees_email UNIQUE (email)
);
