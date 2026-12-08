/*
  Academic ERP - Use Case 4.1 Department CRUD
  File    : alter_academic_erp.sql
  Purpose : adds foreign keys, check constraints and secondary indexes to the
            tables created by create_academic_erp.sql.
  Run order: create -> alter -> insert
*/

use academic_erp;

-- A user always has exactly one role. A role that is in use cannot be removed.
alter table app_user
    add constraint fk_app_user_role
    foreign key (role_id) references role(role_id)
    on delete restrict on update cascade;

-- An employee always belongs to a department. A department that still has
-- employees cannot be deleted (the application reports this as a 409).
alter table employees
    add constraint fk_employees_department
    foreign key (department_id) references departments(department_id)
    on delete restrict on update cascade;

-- Capacity must be a sensible positive number; name must not be blank.
alter table departments
    add constraint ck_departments_capacity CHECK (capacity between 1 and 10000);

alter table departments
    add constraint ck_departments_name CHECK (char_length(trim(name)) > 0);

-- Employees are listed by name inside a department.
create index idx_employees_dept_name on employees(department_id, last_name, first_name);
