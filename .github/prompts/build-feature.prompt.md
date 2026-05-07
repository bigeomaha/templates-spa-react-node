---
name: Build feature
description: "Runs the full pipeline for a feature from current state."
mode: agent
agent: orchestrator
---

Run the full feature pipeline for: ${input:feature_name}

@orchestrator: read filesystem state for features/${input:feature_name}/
and proceed from the current pipeline stage.

If no feature.plan exists: "No plan found. Run /new-feature first."

Stop for human input only at:
- PR creation (infer: false)
- Pipeline failures after 3 cycles
- Breaking contract changes requiring approval
- HIGH/CRITICAL vulnerability requiring approval
