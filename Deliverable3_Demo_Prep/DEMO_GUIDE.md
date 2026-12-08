# Demo guide: Use Case 4.1 Department CRUD

Keep two browser windows ready: one signed in as the **Admin** Google account, one (private window) as the **Normal User** account.

## A. Normal flow (Admin)

1. Open `http://localhost:8080`, click **Sign in with Google**, choose the Admin account. The header shows the **Admin** chip.
2. **Read**: the list shows each department with a bar of employees against capacity. Type in the search box to filter by name.
3. Click a department name: its employees appear on the right (name, title, e-mail, employee id).
4. **Create**: Add department, name `Library`, capacity `8`, save. It appears in the list and is selected.
5. **Update**: Edit `Library`, change capacity to `10`, save.
6. **Delete**: Delete `Library`, confirm. It disappears.

## B. Exception flow

| Do this | Expected result | Why |
|---|---|---|
| Add with empty name and capacity | Field messages, no request sent | client validation (`validation.js`) |
| Add name `Accounts` (or `accounts`) | "A department named 'Accounts' already exists." on the name field | 409, service duplicate check |
| Add name `<b>x</b>` | Name pattern message | `@Pattern` in `DepartmentRequest` |
| Capacity `0`, `-3`, `5.5`, `abc`, `99999` | Capacity message each time | `@Min/@Max`, JSON parsing |
| Edit `Admin` (3 employees), capacity `2` | "Capacity cannot be lower than the 3 employee(s)..." | 409, service rule |
| Delete `Admin` | Dialog says it still has employees, confirm is disabled | 409 rule, also FK `ON DELETE RESTRICT` |
| Open two tabs, delete a department in tab 1, then edit or delete it in tab 2 | "Department N does not exist. It may have been deleted." and list refreshes | 404, `ResourceNotFoundException` |
| Stop MySQL or the backend, click around | "Cannot reach the server" style message, no blank screen | `api.js` |
| In the browser address bar open `/api/departments/abc` | 400 JSON, not 500 | `MethodArgumentTypeMismatchException` handler |

## C. Google OAuth with RBAC

1. Sign out, sign in with the **Normal User** account. Chip reads **Normal user**; there is no Add, Edit or Delete, but the list and employees are visible.
2. Still as normal user, in the browser console run:
   `fetch('/api/departments',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"name":"Hack","capacity":3}'}).then(r=>r.status)`
   It returns **403**: the server enforces the role, hiding the buttons is only cosmetic. (This raw call has no CSRF header, so it would be refused for that reason too. To show the role check itself, copy the request from the Network tab of an admin session, or simply point out the rule in `SecurityConfig`.)
3. Show `app_user` in MySQL: `select u.email, r.role_name from app_user u join role r using(role_id);`
4. Log in with a third Google account not in `app_user`: it is created as USER automatically.

## D. Where to change things (viva question)

| If the examiner asks you to... | Change these places |
|---|---|
| Add a field to a department (e.g. `location`, `head`) | `create_/alter_academic_erp.sql` column, `entity/Department.java`, `dto/DepartmentRequest.java` and `DepartmentResponse.java`, both `@Query` constructors in `repository/DepartmentRepository.java`, `service/DepartmentService.java` (create, update, the `new DepartmentResponse(...)` calls), front-end `DepartmentForm.jsx`, table in `App.jsx`, `validation.js` |
| Change the capacity limit (e.g. max 500) | `@Max` in `DepartmentRequest.java`, `CAPACITY_MAX` in `validation.js`, `ck_departments_capacity` in `alter_academic_erp.sql` |
| Change the name rules | `@Pattern` and `@Size` in `DepartmentRequest.java`, `NAME_PATTERN` and `NAME_MAX` in `validation.js`, `varchar(50)` in the create script and `Department.java` |
| Allow deleting a department with employees | Remove the check in `DepartmentService.delete`, change the FK in `alter_academic_erp.sql` (e.g. `ON DELETE CASCADE`), update `ConfirmDelete.jsx` |
| Change who can do what (e.g. users may edit) | `SecurityConfig.java` request matchers; hide or show buttons via `isAdmin` in `App.jsx` |
| Add a new role (e.g. MANAGER) | Insert into `role`, add matchers in `SecurityConfig.java`, `Role.java` constant, role chip in `Header.jsx` |
| Make a user an admin | Update `app_user.role_id` (or the insert script) |
| Change an error message or add a new error type | `exception/GlobalExceptionHandler.java`, exception classes in `exception/`, messages in `DepartmentService.java` |
| Add a search or sort option | `DepartmentRepository.search`, `DepartmentController.list` parameter, search box in `App.jsx`, `api.js` |
| Change database, port or Google credentials | `application.properties` (or the environment variables) |
| Change the look of the UI | `frontend/src/styles.css`, then `npm run build` |

## E. Request path to explain

Browser (React, `api.js`) sends a request, then Spring Security filter chain (login session, CSRF, role check in `SecurityConfig`), then
`DepartmentController` (validates body with `@Valid`), then `DepartmentService` (business rules, transaction),
then `DepartmentRepository` (Spring Data JPA / JPQL), then MySQL. Errors thrown anywhere are turned into JSON by `GlobalExceptionHandler`.
Login: `/oauth2/authorization/google` redirects to Google, Google calls back to `/login/oauth2/code/google`,
`CustomOidcUserService` looks up the e-mail in `app_user` to decide the role, and the session cookie is set.
