# Style guide

Read this before you design a screen or write text for a util. It applies to people and to coding assistants.

## The first rule

Use what is here before you make something new. If a second util needs a part, move that part into this style guide. Do not copy it, and do not restyle a shared part inside a util.

## Parts

| Need | Use |
|---|---|
| Light and dark switch | `ThemePicker`, at the right of the bottom bar |
| Question, information or steps in a box | `Dialog` |
| Text box that checks its value | `Field` |
| Command to copy | `CopyCommand` |
| Page that cannot send data | `contentSecurityPolicy` from `util-styleguide/vite` |
| Icons | `lucide-react`, 16 px in buttons and 20 px in the side menu |

`starter/` shows them working together.

## Layout

- Top bar: util name, then left-aligned buttons. The main action is last and uses `primary`.
- `workspace`: side menu, main area, and an optional `details` column.
- `start`: a large `drop-zone` for the first action, with other ways to begin beside it.
- Items in one bar line up. `findMisaligned` from `util-styleguide/checks` tests this.
- `band`: the state of the page and the control that changes it.
- `panel`: a group that needs a background. Add `notes` for advice or `risk` for danger.
- `message`: one line under the top bar that says what just happened.
- Bottom bar (`footer`): an About link on the left and the theme switch on the right. About opens a box with the purpose, any "not affiliated" note, and where to report a problem.
- Every page must fit a 390 px wide window and work with the keyboard alone.

## Look

- Use the colour variables in `styles.css`. Do not write a new colour in a util.
- Blue (`blocking`) means in force. Amber (`audit`) means only watching. Grey (`off`) means it does nothing. Red (`risk`, `deny`) means danger or a block.
- Colour never carries meaning alone. Put a word or an icon with it.
- Every flourish must show a state or an order of importance. If it does neither, remove it.
- Do not use small labels above headings, purple, gradients, grids of cards, emoji, badges that are always on, or movement for decoration.
- Show less first. Fold away detail that is safe to ignore. Never fold away a risk.

If a screen feels crowded, use these outside references: [Impeccable](https://github.com/pbakaus/impeccable), "distill" and "layout", and Vercel's Web Interface Guidelines.

## Words

- Write short, plain sentences in the style of ASD-STE100. `npx check-wording` checks this with [OneRead](https://github.com/zorost/oneread).
- One idea in each sentence. Use the active voice and the present tense.
- Do not use contractions, or `should`, `would`, `may`, `might` or `could`.
- A button says what it does: "Remove default rules", not "OK".
- An error says what happened, then what to do next.
- Before a risky step, say what changes and whether it can be undone.
- Do not use hype, or words about how the util is built.

## Promises every util keeps

- What people type or open stays on their PC, and the page says so.
- An opened file is never saved over without a question.
- The page never claims a test on Windows that did not happen.
