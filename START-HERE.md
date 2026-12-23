# Start here

1. Install Node.js (current LTS) and Git.
2. Unzip into an empty project folder (keep the hidden `.agents` folder), then run `git init`.
3. Open that folder as the workspace in Antigravity.
4. Type `/status`. It should say: Phase 0, not started. If the slash commands do not appear, reopen the workspace.
5. Type `/start-phase`.

Commands: `docs/PROMPTS.md`. Progress: `docs/PROGRESS.md`. Check reports: `docs/reports/`.

The script blocks skipping phases and approving unchecked work, but an agent with terminal
access could still bypass it. Approve only after your own manual checks, and keep terminal
commands on "ask first" in Antigravity's settings.
