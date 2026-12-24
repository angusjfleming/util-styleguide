# util-styleguide

The shared style guide: look, working parts and rules for small Windows admin utils. Change something here once, and each util gets it when it moves to the new version.

- `styles.css`: colours, type, controls and page layout, in light and dark.
- `src/`: working parts, such as the theme switch, dialogs, checked text boxes and copyable commands.
- `vite.js`: stops a finished page from sending data anywhere.
- [`GUIDE.md`](GUIDE.md): the rules for layout, look and words.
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

## Change the style guide

1. Make the change, raise `version` in `package.json`, and merge it to `main`.
2. In each util, run `npm update util-styleguide`, look at the screens, and commit `package-lock.json`.

`package-lock.json` holds each util on the exact copy it was tested with. A change here cannot break a util that is already live.
