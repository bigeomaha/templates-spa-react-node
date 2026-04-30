# validate-plan skill

Validates that a feature's planning files are complete
and internally consistent.

## Usage
```
Use the validate-plan skill on features/<name>
```

## Checks
1. All 7 required files exist
2. FLAGS blocks present in every file
3. All required sections present per file
4. No TBD anywhere
5. Cross-file flag consistency:
   - HAS_DB_CHANGES matches DB_CHANGES
   - HAS_UI_CHANGES matches UI_CHANGES
   - API_CHANGES matches across plan/apis
   - EXTERNAL_APIS consistent
   - HAS_NEW_ELEMENTS matches elements/ folder
6. Every feature.ui component has .element file
7. Every feature.apis endpoint in feature.security

## Output
```
VALID — all checks passed
  [files checked]

INVALID — [n] issues found
  ISSUE-001: [file] — [description]
```
