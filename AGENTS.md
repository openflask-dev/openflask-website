# Agent rules

The OpenFlask website: plain HTML, CSS and a little JavaScript. This file is the only place with rules; `CLAUDE.md`,
`.github/copilot-instructions.md`, `.cursor/rules/` and `.gemini/` only point here. Do not copy text into them.

## Check before you say done

- After changing anything in `assets/css` or `assets/js`, run `python3 tools/build.py` and commit the result: the page loads
  the built files in `assets/dist/`, never the sources.
- A Git hook runs the build and fails if it changed anything, so a stale bundle never gets pushed. Turn hooks on once with
  `git config core.hooksPath .githooks`. Do not skip them.
- Look at the page in a browser (`python3 -m http.server`) at desktop and phone width.

## Rules

- A merge deploys the site automatically and the repository is public. Put nothing private in any tracked file: no account,
  team or project names, emails, local paths, or notes about how it is deployed.
- Names: OpenFlask, the `flask` command, task and job. No other product name and no old names.
- No gradient text. No hidden or held-back content: previews and search engines must see the page.
- Internal links go to real sections, never to a bare `#`. Every image has alt text. The description stays under 160 characters.
- Files that are not part of the site must stay in `.vercelignore`.
- Commits use the GitHub no-reply address.

## README

The README is the front door and a short guide, in a clear shape: what it is and a picture, the main features, how to try
it with exact commands, how it works at a glance, where to read more, how to contribute. It can be long where each part is
concrete, and short where the documentation owns the detail. Do not paste the manual into it (every option, every command), and
leave out status history, ports and passwords, and file-by-file tours. A README never holds the only copy of a fact. Names as in
this file.

## Git

- Small commits, one idea each; end an AI-written commit with your `Co-Authored-By` trailer. Do not push unless asked.
- Plans and notes go in `playground/` (git-ignored), never in a commit.
