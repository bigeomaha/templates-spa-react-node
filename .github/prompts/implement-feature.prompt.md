---
name: Implement feature
description: "Implements from approved plan. Skips plan review."
mode: agent
agent: builder
---

Implement feature: ${input:feature_name}

Verify features/${input:feature_name}/${input:feature_name}.feature.plan-review
exists and status: passed before proceeding.

If plan-review missing or failed:
  "Plan not approved. Run /build-feature instead."
