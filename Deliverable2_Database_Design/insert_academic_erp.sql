/*
  Academic ERP - Use Case 4.1 Department CRUD
  File    : insert_academic_erp.sql
  Purpose : seed data (roles, login accounts, departments, sample employees).
  Run order: create -> alter -> insert

  IMPORTANT: replace the two example e-mail addresses below with the two Google
  accounts you will use in the demo (one Admin, one Normal User).
  Any other Google account that logs in is created as a Normal User
  automatically by the application.
*/

use academic_erp;

insert into role(role_name) values
('ADMIN'),
('USER');

insert into app_user(email, role_id) values
('admin.demo@gmail.com',  (select role_id from role where role_name = 'ADMIN')),
('normal.demo@gmail.com', (select role_id from role where role_name = 'USER'));

insert into departments(name, capacity) values
('Admin',            6),
('Accounts',         5),
('Outreach',         4),
('Estate',           3),
('Human Resources',  4);

insert into employees(first_name, last_name, email, title, photograph_path, department_id) values
('Meera', 'Nair', 'meera.nair@iiitb.example', 'Registrar', 'photos/emp_1001.jpg',
 (select department_id from departments where name = 'Admin')),
('Arjun', 'Rao', 'arjun.rao@iiitb.example', 'Admin Officer', 'photos/emp_1002.jpg',
 (select department_id from departments where name = 'Admin')),
('Kavya', 'Shetty', 'kavya.shetty@iiitb.example', 'Office Assistant', 'photos/emp_1003.jpg',
 (select department_id from departments where name = 'Admin')),
('Rahul', 'Verma', 'rahul.verma@iiitb.example', 'Accounts Manager', 'photos/emp_1004.jpg',
 (select department_id from departments where name = 'Accounts')),
('Sneha', 'Iyer', 'sneha.iyer@iiitb.example', 'Accountant', 'photos/emp_1005.jpg',
 (select department_id from departments where name = 'Accounts')),
('Imran', 'Khan', 'imran.khan@iiitb.example', 'Placement Officer', 'photos/emp_1006.jpg',
 (select department_id from departments where name = 'Outreach')),
('Divya', 'Menon', 'divya.menon@iiitb.example', 'Alumni Coordinator', 'photos/emp_1007.jpg',
 (select department_id from departments where name = 'Outreach')),
('Suresh', 'Gowda', 'suresh.gowda@iiitb.example', 'Estate Officer', 'photos/emp_1008.jpg',
 (select department_id from departments where name = 'Estate')),
('Anita', 'Joshi', 'anita.joshi@iiitb.example', 'HR Manager', 'photos/emp_1009.jpg',
 (select department_id from departments where name = 'Human Resources'));
