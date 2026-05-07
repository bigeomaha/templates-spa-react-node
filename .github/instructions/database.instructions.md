---
applyTo: "backend/prisma/**"
---

## Database and Prisma conventions

Read full examples in .github/CONVENTIONS.md section 6.

### Every model must have
```prisma
<table_singular>_id  String   @id @default(uuid())
created_at           DateTime @default(now()) @db.Timestamptz
updated_at           DateTime @updatedAt      @db.Timestamptz
deleted_at           DateTime?               @db.Timestamptz
@@index([deleted_at], name: "idx_<table>_deleted_at")
@@map("<tablename>")   ← lowercase no separator plural
```

### Naming
```
Tables:      lowercase no separator plural → userprofiles
Join tables: plural_plural underscore → users_roles
Columns:     snake_case
PKs:         <table_singular>_id → userprofile_id
FKs:         same name as PK referenced
Timestamps:  _at suffix + @db.Timestamptz
Date only:   _date suffix + @db.Date
Booleans:    is_ / has_ / can_ prefix
DB objects:  f_ v_ t_ idx_ fk_ ck_ uq_ prefixes
```

### Relations — always
```prisma
@relation(fields: [fk], references: [pk], onDelete: Restrict, onUpdate: Cascade)
```

### Soft delete — every query
```
Every read: where: { deleted_at: null }
Every softDelete: prisma.$transaction()
Never: prisma.model.delete()
```

### Queries — always explicit select
```typescript
prisma.model.findUnique({
  where:  { id, deleted_at: null },
  select: { id: true, email: true } // never return password_hash
});
```

### Migrations
```
Create: npx prisma migrate dev --name <description>
Deploy: npx prisma migrate deploy
After:  npx prisma generate
Never modify migration files directly.
```
