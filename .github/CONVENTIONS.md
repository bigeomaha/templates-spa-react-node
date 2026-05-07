# Conventions

## 1. TypeScript

### Interfaces vs types
```typescript
// Interfaces for object shapes — always I prefix
interface IUserCreateInput {
  email: string;
  first_name: string;
  last_name: string;
}

// Type aliases for unions, primitives, utilities
type UserId = string;
type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: IApiError;
};

// Enums are BANNED — use const objects with as const
const UserRole = {
  admin: 'admin',
  user:  'user',
  guest: 'guest',
} as const;
type UserRole = typeof UserRole[keyof typeof UserRole];
```

### Explicit return types — always
```typescript
// Internal — const arrow, explicit return type
const formatDate = (date: Date): string =>
  date.toISOString().split('T')[0];

const isExpired = (expires_at: Date): boolean =>
  expires_at < new Date();

// Exported — named declaration, explicit return type
export function createUser(
  input: IUserCreateInput
): Promise<IUser> {
  return userService.create(input);
}

export async function GET(req: Request): Promise<NextResponse> {
  const users = await getUsers();
  return NextResponse.json(users);
}
```

### Variable naming
```typescript
// snake_case for all data
const user_id = '123';
const is_active = true;
const max_retries = 3;
const has_permission = false;
const can_delete = true;

// Module-level constants — UPPER_SNAKE
const MAX_RETRIES = 3;
const API_BASE_URL = 'http://localhost:3001';

// camelCase for all callables
const formatDate = (): string => {};
const onClick = (): void => {};
export function createUser(): Promise<IUser> {}
```

### Import ordering
```typescript
// 1. Node built-ins
import path from 'path';
import fs from 'fs';

// 2. External packages
import { z } from 'zod';
import express from 'express';

// 3. Internal @/ aliases
import type { IUserCreateInput } from '@/types';
import { createUser } from '@/lib/user.service';

// 4. Relative (same folder only)
import { formatDate } from './utils';

// Rules:
// - All imports at top of file — no mid-file imports
// - Type-only imports: import type {}
// - Never relative paths for src/ files — always @/
```

### Switch statements
```typescript
// Every case: explicit break/return/throw
// Every switch: default case that throws
// No fall-through ever

const getStatusMessage = (status: string): string => {
  switch (status) {
    case 'active':
      return 'User is active';
    case 'suspended':
      return 'User is suspended';
    default:
      throw new Error(`Unknown status: ${status}`);
  }
};
```

---

## 2. React components

### File and folder structure
```
frontend/src/components/
└── user_card/                    ← underscore folder
    ├── user-card-comp.tsx        ← component (hyphen + Comp)
    └── user-card.test.tsx        ← colocated test

frontend/src/components/ui_feedback/
    ├── ui-message-comp.tsx       ← all message states (STUB — implement per project)
    └── ui-skeleton-comp.tsx      ← loading states (STUB — implement per project)
```

### Component anatomy
```tsx
import type { IUserCardProps } from '@/types';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Props interface — I prefix + Props suffix
interface IUserCardProps {
  user_id:    string;
  first_name: string;
  last_name:  string;
  email:      string;
  is_active:  boolean;
  onDelete?:  (user_id: string) => void;
}

// Named export, PascalCase + Comp suffix
export function UserCardComp({
  user_id,
  first_name,
  last_name,
  email,
  is_active,
  onDelete,
}: IUserCardProps): JSX.Element {

  // State — snake_case variable, camelCase setter
  const [is_expanded, setIsExpanded] = useState(false);

  // Handlers — camelCase, on prefix
  const onExpandClick = (): void => {
    setIsExpanded(prev => !prev);
  };

  const onDeleteClick = (): void => {
    onDelete?.(user_id);
  };

  return (
    <div className={cn(
      'rounded-lg border p-4',
      is_active ? 'border-border' : 'border-destructive opacity-50'
    )}>
      <h3 className="text-sm font-medium text-foreground">
        {first_name} {last_name}
      </h3>
      <p className="text-sm text-muted-foreground">{email}</p>
      <Button variant="outline" size="sm" onClick={onExpandClick}>
        {is_expanded ? 'Collapse' : 'Expand'}
      </Button>
      {onDelete && (
        <Button variant="destructive" size="sm" onClick={onDeleteClick}>
          Delete
        </Button>
      )}
    </div>
  );
}
```

### Required for every data-fetching component
```tsx
export function UserListComp(): JSX.Element {
  const { users, is_loading, error } = useUsers();

  if (is_loading) return <UiSkeletonComp variant="user-card" />;
  if (error)      return <UiMessageComp type="error" message={error} />;
  if (!users.length) return <UiMessageComp type="empty" message="No users found." />;

  return (
    <ul>
      {users.map(user => (
        <UserCardComp key={user.userprofile_id} {...user} />
      ))}
    </ul>
  );
}
```

### Custom hooks
```typescript
// Location: frontend/src/hooks/use-<name>.ts
export function useUsers(): IUseUsersReturn {
  const [users, setUsers]           = useState<IUser[]>([]);
  const [is_loading, setIsLoading]  = useState(true);
  const [error, setError]           = useState<string | null>(null);

  return { users, is_loading, error };
}

interface IUseUsersReturn {
  users:      IUser[];
  is_loading: boolean;
  error:      string | null;
}
```

---

## 3. API routes (backend)

### File structure
```
backend/src/api/protected/users/
├── users.routes.ts       ← URL mapping only
└── users.controller.ts   ← request/response only
```

### routes.ts — URL mapping only
```typescript
import { Router } from 'express';
import { getUsers, createUser, deleteUser } from './users.controller';

const router = Router();

router.get('/',       getUsers);
router.post('/',      createUser);
router.delete('/:id', deleteUser);

export { router as usersRouter };
```

### controller.ts — request/response only
```typescript
import type { Request, Response, NextFunction } from 'express';
import { CreateUserSchema } from '@/schemas/users.schema';
import { createUser as createUserService } from '@/lib/users';

export async function createUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // 1. Validate — always first, always Zod safeParse
    const parsed = CreateUserSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: {
          code:    'VALIDATION_ERROR',
          message: 'Invalid input',
          fields:  parsed.error.flatten().fieldErrors,
        },
      });
      return;
    }

    // 2. Call service
    const user = await createUserService(parsed.data);

    // 3. Return response
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    next(error); // always pass to error middleware
  }
}
```

### Response shape — always
```typescript
// Success
{ success: true, data: T }
{ success: true, data: T[], meta: IPaginationMeta }

// Error (including 500)
{ success: false, error: { code: string, message: string, fields?: Record<string, string[]> } }
```

### HTTP status codes
```
200 GET/PUT success    201 POST created      204 DELETE success
400 validation error   401 unauthenticated   403 forbidden
404 not found          409 conflict          422 business rule
503 upstream down
```

---

## 4. Service layer

### Flat vs folder
```
Single concern (CRUD only):
  posts.service.ts

Multiple concerns:
  auth/
    index.ts                    ← re-exports only
    auth.google.service.ts
    auth.password.service.ts
    auth.token.service.ts
```

### index.ts — re-exports only
```typescript
// lib/auth/index.ts
export { authenticateWithGoogle }   from './auth.google.service';
export { loginWithPassword }        from './auth.password.service';
export { createToken, verifyToken } from './auth.token.service';

// Controllers import from index — never from individual files
// ✓ import { loginWithPassword } from '@/lib/auth';
// ✗ import { loginWithPassword } from '@/lib/auth/auth.password.service';
```

### Service file anatomy
```typescript
import type { IUser, IUserCreateInput } from '@/types';
import { prisma } from '@/lib/db';
import { AppError } from '@/lib/app-error';

export async function getUserById(
  userprofile_id: string
): Promise<IUser> {
  const user = await prisma.userprofile.findUnique({
    where: { userprofile_id, deleted_at: null },
    select: { userprofile_id: true, email: true, first_name: true, last_name: true },
  });
  if (!user) throw new AppError('NOT_FOUND', 'User not found', 404);
  return user;
}

export async function softDeleteUser(
  userprofile_id: string
): Promise<void> {
  await getUserById(userprofile_id); // throws NOT_FOUND if missing
  await prisma.$transaction(async (tx) => {
    await tx.userprofile.update({
      where: { userprofile_id, deleted_at: null },
      data:  { deleted_at: new Date() },
    });
    // DB trigger cascades to children automatically
  });
}
```

### Pagination
```typescript
interface IPaginationInput { page: number; per_page: number; }
interface IPaginatedResult<T> {
  data: T[];
  meta: { total: number; page: number; per_page: number; has_more: boolean; };
}
```

---

## 5. Zod schemas

### Schema anatomy
```typescript
// backend/src/schemas/users.schema.ts
import { z } from 'zod';

export const CreateUserSchema = z.object({
  email:      z.string().email('Invalid email address'),
  first_name: z.string().min(1, 'First name is required').max(100),
  last_name:  z.string().min(1, 'Last name is required').max(100),
});
export type ICreateUserInput = z.infer<typeof CreateUserSchema>;

export const GetUsersQuerySchema = z.object({
  page:     z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(20),
});
export type IGetUsersQuery = z.infer<typeof GetUsersQuerySchema>;
```

### Rules
```
Always safeParse in controllers — never parse()
Always explicit error messages — z.string().min(1, 'Required')
Always z.coerce for query strings — z.coerce.number()
Never z.coerce for request body — JSON has correct types
Optional fields: .optional() — unless DB column is nullable
```

### Schema sync rule
```
When updating a backend schema in backend/src/schemas/:
  Check frontend/src/schemas/ for a matching file.
  Update shared validation rules.
  Preserve frontend-only fields (confirm_password, UI state).
  Backend and frontend schemas are SEPARATE files — never shared via import.
```

---

## 6. Prisma and database

### Model template
```prisma
model Userprofile {
  userprofile_id  String    @id @default(uuid())

  // your fields here
  email           String    @unique
  first_name      String
  is_active       Boolean   @default(true)

  created_at      DateTime  @default(now()) @db.Timestamptz
  updated_at      DateTime  @updatedAt      @db.Timestamptz
  deleted_at      DateTime?                 @db.Timestamptz

  @@index([deleted_at],  name: "idx_userprofiles_deleted_at")
  @@map("userprofiles")
}
```

### Naming
```
Tables:      lowercase no separator plural → userprofiles
Join tables: plural_plural underscore → users_roles
Columns:     snake_case → first_name, created_at
PKs:         <table_singular>_id → userprofile_id
FKs:         same name as PK referenced → userprofile_id
Timestamps:  _at suffix + @db.Timestamptz
Date only:   _date suffix + @db.Date
DB objects:  f_ v_ t_ idx_ fk_ ck_ uq_ prefixes
```

### Relations
```prisma
@relation(
  fields:     [fk_field],
  references: [pk_field],
  onDelete:   Restrict,
  onUpdate:   Cascade
)
```

### Soft delete — every query
```typescript
// ALWAYS filter deleted_at: null
prisma.model.findMany({ where: { deleted_at: null } });
prisma.model.findUnique({ where: { id, deleted_at: null } });

// NEVER hard delete
// ✗ prisma.model.delete(...)

// ALWAYS softDelete in $transaction
export async function softDeleteModel(id: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.model.update({
      where: { id, deleted_at: null },
      data:  { deleted_at: new Date() },
    });
  });
}
```

### Queries — explicit select
```typescript
// Always select only needed fields
// Never return password_hash or tokens
prisma.userprofile.findUnique({
  where:  { userprofile_id, deleted_at: null },
  select: { userprofile_id: true, email: true, first_name: true },
});
```

---

## 7a. Backend tests

### Structure
```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('@/lib/db', () => ({
  prisma: {
    userprofile: {
      findUnique: vi.fn(),
      findMany:   vi.fn(),
      create:     vi.fn(),
      update:     vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

import { prisma } from '@/lib/db';

describe('getUserById', () => {
  beforeEach(() => vi.clearAllMocks());

  describe('happy path', () => {
    it('should return user when found', async () => { ... });
  });

  describe('error cases', () => {
    it('should throw NOT_FOUND when user does not exist', async () => {
      vi.mocked(prisma.userprofile.findUnique).mockResolvedValue(null);
      await expect(getUserById('uuid-123'))
        .rejects.toMatchObject({ code: 'NOT_FOUND', status_code: 404 });
    });
  });

  describe('boundary conditions', () => {
    it('should query with deleted_at: null filter', async () => {
      vi.mocked(prisma.userprofile.findUnique).mockResolvedValue(null);
      try { await getUserById('uuid-123'); } catch {}
      expect(prisma.userprofile.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ deleted_at: null }),
        })
      );
    });
  });
});
```

### Required per service function
```
□ Happy path
□ NOT_FOUND for missing resource
□ deleted_at: null filter verified
□ At least one throw/rejection
□ Boundary and invalid inputs

softDelete additionally:
□ deleted_at is set (not row deleted)
□ $transaction is used
□ Idempotent (second call = NOT_FOUND)
□ Transaction rollback on error
```

---

## 7b. Frontend tests

### Component test
```tsx
// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UserCardComp } from './user-card-comp';

const mock_user = {
  user_id: 'uuid-123', first_name: 'Clark',
  last_name: 'Kent', email: 'clark@test.com', is_active: true,
};

describe('UserCardComp', () => {
  describe('rendering', () => {
    it('should render user name', () => {
      render(<UserCardComp {...mock_user} />);
      expect(screen.getByText('Clark Kent')).toBeInTheDocument();
    });
  });

  describe('interactions', () => {
    it('should call onDelete with user_id when delete clicked', () => {
      const mock_on_delete = vi.fn();
      render(<UserCardComp {...mock_user} onDelete={mock_on_delete} />);
      fireEvent.click(screen.getByRole('button', { name: /delete/i }));
      expect(mock_on_delete).toHaveBeenCalledWith('uuid-123');
    });
  });
});
```

### Required per component
```
□ Renders expected content with valid props
□ Handles missing optional props (no crash)
□ Handles boundary values (empty, long strings)

Data-fetching additionally:
□ Loading → UiSkeletonComp visible
□ Error → UiMessageComp error visible
□ Empty → UiMessageComp empty visible
□ Success → data renders
```

---

## 7c. Data integrity tests

### Setup
```typescript
// tests/integration/db.setup.ts
// Uses real TEST_DATABASE_URL — never mocked
import { PrismaClient } from '@prisma/client';

export const test_prisma = new PrismaClient({
  datasources: { db: { url: process.env.TEST_DATABASE_URL } }
});

export async function resetDatabase(): Promise<void> {
  await test_prisma.$executeRaw`TRUNCATE TABLE ... RESTART IDENTITY CASCADE`;
}
```

### Required per model with relations
```
□ Soft delete parent → child deleted_at set (cascade)
□ Soft deleted records invisible to service queries
□ Already-deleted child not re-deleted (timestamp preserved)
□ Hard delete parent with children → FK throws
□ Create child with missing parent → FK throws
□ Transaction failure → no partial writes
□ Soft delete idempotent → second call = NOT_FOUND
```

Unit tests mock the DB — they cannot catch cascade or FK issues.
Integration tests use a real database. Both are required.
