# util-styleguide

The shared style guide: look, working parts and rules for small Windows admin utils. Change something here once. When a util moves to the new version, it gets the change.

- `styles.css`: colours, type, controls and page layout, in light and dark.
- `src/`: working parts, such as the theme switch, dialogs, checked text boxes and copyable commands.
- `vite.js`: stops a finished page from sending data anywhere.
- [`GUIDE.md`](GUIDE.md): the rules for layout, look and words.
- `checks/`: finds problems with layout, words, private text and security. See [Checks](#checks).
- `starter/`: a small working util to copy.

## Start a new util

1. Copy everything in `starter/` to a new repository, with its hidden files.
2. Replace `new-util` and `New util` with the name of the util.
3. Run `npm install`, then `npm run dev`.

## Use it in a util that exists

1. Add a file named `.npmrc` with the line `allow-git=root`. Without it, npm 12 refuses packages from GitHub.
2. Run `npm install github:angusjfleming/util-styleguide`.
3. In the first script, import `util-styleguide/styles.css` before the util's own styles.
4. Import parts from `util-styleguide`, and delete the copies in the util.

The util must use React 19 and Vite 8.

## Checks

| Check | Where it runs | What it finds |
|---|---|---|
| Layout | Browser tests | An item in a bar that sits higher or lower than the items beside it |
| Screens | Pull requests | Each screen that changed, as pictures before and after. It informs the reviewer and does not fail. |
| Wording | Pull requests | Text that does not follow ASD-STE100 |
| Security | Pull requests | Secrets in any commit, and packages with known high-risk vulnerabilities |
| Public text | Your PC, before a push | Private names, and words that report a private conversation |

To add them to a util that exists, copy these from `starter/`:

1. `.github/workflows/checks.yml`.
2. `tests/screens.spec.ts`. Change it to open each screen of the util.
3. The `prepare` script in `package.json`. It turns on the public text check for each push.
4. `CLAUDE.md`.

**Wording.** Run `npx check-wording`. It needs Python and [OneRead](https://github.com/zorost/oneread), which `pip install git+https://github.com/zorost/oneread` installs. To keep a text that it reports, such as a command, run `npx check-wording --accept` and commit `wording-accepted.txt`.

**Public text.** The private names are not in this repository. Put them in a private file, one on each line, and set `PRIVATE_NAMES_FILE` to its path. Git cannot see a pull request description, so check the draft first: `npx check-public-text draft.md`.

## Change the style guide

1. Make the change, raise `version` in `package.json`, and open a pull request. Compare the pictures, then merge it.
2. In each util, run `npm update util-styleguide`, check the screens, and commit `package-lock.json`.

`package-lock.json` holds each util on the exact copy it was tested with. A change here cannot break a util that is already live.
