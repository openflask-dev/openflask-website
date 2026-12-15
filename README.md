# OpenFlask website

The page at https://openflask.dev. Plain HTML, CSS and a little JavaScript. A merge to `main` deploys it.

```bash
python3 -m http.server      # preview at http://localhost:8000
python3 tools/build.py      # after changing assets/css or assets/js; commit the result
```

The page loads the built files in `assets/dist/`, never the sources. Each source file starts with a comment saying what it does.
The rules for working here are in [`AGENTS.md`](AGENTS.md).
