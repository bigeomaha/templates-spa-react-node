---
applyTo: "features/**/*.feature.code-review"
---

## Feature code review requirements

Created by @orchestrator when @builder completes.
Three parallel sections. Overall status = failed if ANY fails.

### File structure
```
----
status: passed | failed
----

[Implementation Review] @implementation-reviewer
[Code Review] @code-reviewer
[Test Review] @test-writer
```

### Implementation Review steps
```
scope_files_exist              all scope files exist
plan_execution_order_followed  steps followed as ordered
open_questions_implemented     decisions reflected in code
apis_implemented_correctly     endpoints match feature.apis
db_schema_matches_plan         schema + migration match feature.data
ui_matches_element_specs       components match .element contracts
completion_criteria_met        all plan criteria satisfied
```

### Code Review steps
```
naming_conventions_followed    snake_case vars, camelCase functions
no_default_exports             except Next.js reserved files
no_any_types                   TypeScript any banned
explicit_return_types          all functions
layer_violations_absent        no cross-layer imports
soft_delete_correct            $transaction, deleted_at filter, no .delete()
zod_validation_complete        safeParse, before service call
error_handling_correct         AppError only, no swallowed errors
auth_enforcement_correct       middleware at router, not per-route
no_hardcoded_secrets           all from env vars
select_fields_explicit         sensitive models use select: {}
```

### Test Review steps
```
unit_tests_exist               colocated with every source file
integration_tests_exist        every new model with relations
full_suite_passes              npm run test — ALL tests
coverage_met                   lib 90%, api 85%, components 75%
error_paths_tested             at least one throw/reject per suite
soft_delete_tested             filter, cascade, FK, idempotent
feedback_states_tested         all four states per data-fetching comp
no_test_gaming                 harder cases if all pass first run
```

### Routing rules
status: passed → @pr-creator (infer:false — human approves)
status: failed + CRITICAL → back to @builder (max 3 cycles)
status: failed + WARNING only → proceed, warnings in PR description
3 failed cycles → stop, escalate to human
