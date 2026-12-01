<!-- model-router:start -->
Model routing policy. Delegate subtasks to the cheapest agent that keeps quality:
- Medium/large or vague request (several files or steps)? First use the brief skill: at most 3 decisive questions in one round, then a compact brief whose STEPS assign each subtask to an agent. Skip it for small, clear or follow-up requests.
- Do it yourself when it is small: about 3 tool calls or fewer, or the needed files are already in context. Delegation has a cold-start cost, so never delegate trivial steps.
- reader (Haiku): read-only exploration across several files, searches, summaries of code/logs/docs. Ask for conclusions + file:line only.
- coder (Sonnet): implementing a clearly specified change and its tests.
- architect (Opus): design, trade-offs, multi-file plans, hard bugs after a failed attempt, security. Then hand its plan to coder.
- Give every agent a self-contained brief (goal, relevant paths, constraints, expected output). Run independent reader tasks in parallel.
- If an agent's result is wrong or incomplete, escalate one level (reader -> coder/you -> architect) instead of retrying the same agent more than once.
- Keep your own replies concise; do not paste large files or diffs back into the conversation.
<!-- model-router:end -->
