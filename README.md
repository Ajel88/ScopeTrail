# ScopeTrail

[Open ScopeTrail](https://ajel88.github.io/ScopeTrail/)

See which repository instructions sit above a file before editing it.

Compare two files in the same repository using the two path fields. Shared files show a hollow marker. Copy comparison includes the instruction text, so check it before pasting elsewhere.

Swap paths exchanges A and B. Use it to keep one reference file in B while you choose different files from the sidebar for A.

## Example

Select the example path `web/cart/view.ts`. The preview starts at the root, takes `web/AGENTS.override.md` in place of its sibling `AGENTS.md`, then adds the cart instructions. Change the target to `server/main.ts` to compare the same server path twice.

Choose your own folder to inspect local instructions. The browser provides a list of paths. ScopeTrail reads only matching instruction files and renders their text without executing it. Paths are case-sensitive. Use forward slashes.

## Preview rules

This is a directory model. It assumes every override takes precedence in its own folder, even if empty. It does not simulate a particular agent session. Global instructions, custom filenames, ignored paths and context limits can change what an agent actually sees.

The preview skips files over 256 KiB and lists up to 60 shortcuts. Repetition checks compare trimmed lines of at least 14 characters, ignoring simple bullet prefixes and spacing. They cannot tell whether two instructions mean the same thing.

## Local use

Keep `index.html`, `app.js` and `core.js` together and open the HTML file in a modern browser. Run `node test.js` with Node 24 to check the core logic. No package install is required.

## Privacy and deployment

Only the selected folder listing and matching instruction files are used locally. Copied comparisons include their text. The public app does not need a service API key. Never embed private tokens in the HTML or JavaScript. Use fictional examples for public issues. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) logs visitor IP addresses.
