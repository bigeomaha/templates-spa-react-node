---
applyTo: "features/**/*.feature.plan-review"
---

## Feature plan review requirements

Created by @orchestrator when phase 1 review begins.
Three parallel sections — each reviewer writes their own.
Overall status = failed if ANY section status = failed.

### File structure
```
----
status: passed | failed
----

[Security Review] @security-reviewer
[Data Review] @data-reviewer
[Architecture Review] @architecture-reviewer
```

### Section format — when passed
```
[Security Review] @security-reviewer
status: passed

security_approved             = passed
auth_levels_match_apis        = passed
input_validation_complete     = passed
sensitive_fields_documented   = passed
attack_surface_documented     = passed
secrets_in_env_example        = passed
package_vulnerabilities_clear = passed
```

### Section format — when failed
```
[Data Review] @data-reviewer
status: failed

[step] = passed | failed

[Reasoning]
Plain English explanation of what failed and why.

[Blockers]
BLOCKER-001 CRITICAL | WARNING | SUGGESTION
Description. Resolution: what needs to change. Owner: @agent
```

### Blocker severity
CRITICAL → pipeline cannot proceed
WARNING  → proceed but must fix before PR
SUGGESTION → not blocking

### Routing rules
status: passed → proceed to @builder
status: failed + CRITICAL → back to @planner (max 3 cycles)
status: failed + WARNING only → may proceed, track warnings
3 failed cycles → stop, escalate to human
