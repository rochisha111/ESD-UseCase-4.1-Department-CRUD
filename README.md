# Academic ERP: Use Case 4.1 Department CRUD

Rochisha Tewari, MT2026081. CSE513B Enterprise Software Development, individual project.

An administrator can create, read, update and delete university departments (name and capacity).
Selecting a department shows its employees. Login is with Google; the Admin role can change
departments, the Normal User role can only view them.

## Folder layout

| Folder | Deliverable |
|---|---|
| `Deliverable1_Software/backend` | Spring Boot 3 (Java 17) REST backend: controller, service, repository, entity, DTO, exception layers |
| `Deliverable1_Software/frontend` | React (Vite) front-end source. Its production build is already copied into `backend/src/main/resources/static` |
| `Deliverable2_Database_Design` | `Database_Design_UseCase_4.1.pdf` (class diagram, OR mapping, scripts) and `create_`, `alter_`, `insert_academic_erp.sql` |
| `Deliverable3_Demo_Prep` | `DEMO_GUIDE.md`: demo script and a map of where to change what |

## Prerequisites

Java 17 or later, Maven 3.8+, MySQL 8, and two Google accounts (one Admin, one Normal User).
Node 18+ is needed only if you want to change the front-end.

## 1. Database

Edit `Deliverable2_Database_Design/insert_academic_erp.sql` and replace `admin.demo@gmail.com` and
`normal.demo@gmail.com` with your two Google accounts. Then run, in this order:

```
mysql -u root -p < Deliverable2_Database_Design/create_academic_erp.sql
mysql -u root -p < Deliverable2_Database_Design/alter_academic_erp.sql
mysql -u root -p < Deliverable2_Database_Design/insert_academic_erp.sql
```

## 2. Google OAuth client

1. Open Google Cloud Console, create a project, then **APIs & Services > OAuth consent screen**.
   Choose External, and while the app is in Testing add both Google accounts under **Test users**.
2. **Credentials > Create credentials > OAuth client ID > Web application**.
3. Under **Authorized redirect URIs** add exactly: `http://localhost:8080/login/oauth2/code/google`
4. Copy the client id and secret.

## 3. Run

Set the credentials as environment variables, then start the backend.

Linux / macOS:
```
export GOOGLE_CLIENT_ID=...apps.googleusercontent.com
export GOOGLE_CLIENT_SECRET=...
export DB_USER=root
export DB_PASSWORD=your_mysql_password
cd Deliverable1_Software/backend
mvn spring-boot:run
```

Windows (PowerShell): use `$env:GOOGLE_CLIENT_ID="..."` and so on, then `mvn spring-boot:run`.

Open <http://localhost:8080>. Sign in with the Admin account in one browser profile and the
Normal User account in another (or use a private window) to show both roles.

## Roles

| Role | Can do |
|---|---|
| ADMIN | View, add, edit, delete departments; view employees of a department |
| USER | View departments and their employees only |

Roles come from the `app_user` table. A Google account that is not in the table is registered
automatically as USER on first login. To make someone an admin, set their `role_id` to the ADMIN role.

## Changing the front-end (optional)

```
cd Deliverable1_Software/frontend
npm install
npm run build      # writes into backend/src/main/resources/static
npm run dev        # or: dev server on :5173, proxies to the backend on :8080
```
When using `npm run dev`, Google login still returns to `localhost:8080`; use the built version for the demo.

## REST API

| Method and path | Access | Result |
|---|---|---|
| `GET /api/me` | any signed in user | email, name, role |
| `GET /api/departments?q=` | ADMIN, USER | departments with employee count, optional name search |
| `GET /api/departments/{id}` | ADMIN, USER | one department |
| `GET /api/departments/{id}/employees` | ADMIN, USER | employees of the department |
| `POST /api/departments` | ADMIN | 201 created |
| `PUT /api/departments/{id}` | ADMIN | 200 updated |
| `DELETE /api/departments/{id}` | ADMIN | 204 deleted |

Expected errors never return 500: 400 invalid input, 401 not signed in, 403 not an admin,
404 not found, 409 conflict (duplicate name, capacity below employee count, department still has employees).
