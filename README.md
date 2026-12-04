# Render Detective

A small contact list built to watch how React renders, re-renders and commits. It has search, a favorites filter, a save/unsave button on each contact and a theme switch. The Console logs every render so you can see which components React calls and which it skips.

Built with React 19, Vite and Tailwind CSS. No backend or API.

## Run it

```bash
npm create vite@latest render-detective -- --template react
cd render-detective
npm install
npm install tailwindcss @tailwindcss/vite
```

Copy this folder's `vite.config.js` and `src/` over the generated ones, then:

```bash
npm run dev
```

Open the browser Console and the React DevTools. In development, `StrictMode` calls components twice on purpose, so expect extra logs. They are not production behaviour.

## Project structure

```
src/
  App.jsx                    shared state: contacts, query, onlyFavorites, dark
  main.jsx                   StrictMode + Tailwind import
  index.css                  Tailwind import + class-based dark variant
  components/
    ContactList.jsx          maps contacts to cards, shows the empty state
    ContactCard.jsx          memoized card with the Save button
  data/
    contacts.js              starting data
  examples/                  Examples 1-12 from the notes, one file each
```

To run an example, change the import in `main.jsx`, for example `import App from './examples/Example02ParentChild.jsx'`. Change it back to `./App.jsx` afterwards.

---

## Part A: Explain

**Trigger, render, commit.** React updates the screen in three stages.

1. **Trigger.** Something asks React to check the UI. That is either the first mount or a state setter such as `setCount`.
2. **Render.** React calls the component functions and evaluates their JSX to work out what the UI should look like. No DOM changes happen in this stage.
3. **Commit.** React compares the result with the previous one and applies only the necessary changes to the real DOM. The browser then paints.

A render is a calculation, and a commit is the actual page change. A component can render without the commit changing anything.

**The three re-render paths.**

- **A. Its own state changes.** A setter such as `setQuery` makes that component render again.
- **B. Its parent renders.** By default, children run again whenever the parent renders, even when their props are the same.
- **C. A context value it reads changes.** Every component using `useContext` for that context renders.

Changing `ref.current` or a plain local variable triggers none of these.

## Part B: Observe

These are the results I expect from the code in `examples/`. Please confirm them in your own Console, because I have not run the app.

| Example | Click | Console | Screen |
|---|---|---|---|
| 1 Counter | Add one | `Counter rendered with: 1`, then 2, 3... | The number increases. |
| 2 Parent and child | Parent clicks | `App rendered`, then `Greeting rendered` | Only the button label changes. The greeting text is the same. |

Example 2 shows that `Greeting` is called again because its parent rendered, but its output is identical, so React leaves its paragraph untouched in the DOM. In development, each log may appear twice because of StrictMode.

## Part C: Preserve or reset (Example 6)

`Draft` keeps its message in its own state. React ties state to a component's position in the tree, its type and its key.

- **Checkbox off:** the key is always `'shared'`. When you switch contact, it is the same component at the same position with the same key, so React keeps the instance and the typed message stays.
- **Checkbox on:** the key is the selected name. Switching contact changes the key from `Aline` to `Eric`, so React discards the old `Draft` and mounts a new one with empty state. The draft clears.
- **Toggling the checkbox itself** changes the key between `'shared'` and the name, so it resets the draft once.

Use a key for list items (stable IDs) and as a deliberate way to reset a component. Never use `Math.random()` for keys.

## Part D: Reduce work (Examples 4A and 4B)

- **4A.** The `count` state is in `App`. Each click renders `App`, which renders its children, so `StudentList rendered` is logged every time even though its output never changes.
- **4B.** The state is moved into `Counter`. A click renders only `Counter`. `App` and `StudentList` are not involved, so `StudentList rendered` appears once, on mount.

The fix is to move state down to the smallest component that needs it. This is simpler and more reliable than adding `memo`. Example 5 shows a related technique: content passed through `children` is created by the parent, so the wrapper's own state changes do not recreate it.

## Part E: Build

Everything is in `src/`. Walkthrough for the facilitator:

**State variables in `App`**

| State | Purpose |
|---|---|
| `contacts` | The source of truth. Changed only through immutable updates. |
| `query` | Controlled value of the search input. |
| `onlyFavorites` | Controlled value of the Favorites only checkbox. |
| `dark` | Theme. Changing it does not touch the data. |

**Keys.** `ContactList` uses `key={contact.id}` on each `ContactCard`. These IDs are stable, unique among siblings and come from the data. Indexes and random values would break identity when the list is filtered, sorted or reordered.

**`memo` on `ContactCard`.** React can skip rendering a card when its props are shallowly equal to the last render. The card receives only `contact` and `onToggle`. It is skipped whenever both are unchanged: on a theme change, and on search or favorites changes for cards that stay in the list.

**`useCallback` on `toggleFavorite`.** Without it, `App` would create a new function on every render. That new reference would defeat `memo` on every card. The dependency array is empty because the function uses the updater form, `setContacts(items => ...)`, so it never needs to read `contacts` directly.

**`useMemo` on `visible`.** It caches the filtered and sorted list and recalculates only when `contacts`, `query` or `onlyFavorites` change. A theme change reuses the cached array. The `sort` runs on the new array that `filter` created, so the `contacts` state is never mutated.

**Immutable update.** Toggling a favorite uses `items.map(...)` with `{ ...c, favorite: !c.favorite }`. Only the changed contact gets a new object. The other contacts keep their reference, so their cards can skip rendering.

**Theme without props.** `App` toggles a `dark` class on its root element, and Tailwind's `dark:` variant (enabled in `index.css` with `@custom-variant`) restyles everything through CSS. Because no `dark` prop is passed down, a theme change leaves every card's props untouched, so the memoized cards skip rendering.

**Expected Console behaviour**

| Action | `App` | `ContactList` | `ContactCard` |
|---|---|---|---|
| Type in search | renders | renders | only cards that enter or leave the list mount; unchanged ones skip |
| Favorites only on/off | renders | renders | same as above |
| Save one contact | renders | renders | only the changed contact's card renders |
| Change theme | renders | renders | skipped, props unchanged |

## Part F: Profiler

Use the React DevTools Profiler: start recording, perform one action (for example Change theme), stop, and read the flame graph for what rendered and how long it took. Record several samples, since a single reading is noisy.

**Candidate unnecessary render.** When the theme changes, `ContactList` renders again even though its `contacts` and `onToggle` props are identical. It only returns a list of elements, which is quick.

**Is it worth fixing?** No. With four contacts, the render takes a negligible fraction of a millisecond. Wrapping `ContactList` in `memo` would add complexity for no visible benefit. It becomes worth fixing only if the Profiler shows a slow list (for example thousands of rows with expensive cards). The right order is to fix state ownership first, then measure, then optimize.

| Action | Components that rendered | Duration (ms) |
|---|---|---|
| Change theme | _fill in from your Profiler_ | |
| Save one contact | _fill in from your Profiler_ | |

## Success checklist

- [x] Theme button changes the background and never touches the contact data.
- [x] Search is controlled by state and is case-insensitive.
- [x] Favorites only works, including an empty state with the message "No contacts match."
- [x] Save and unsave update `contacts` immutably.
- [x] All cards use stable `id` keys.
- [ ] Compare parent, list and card renders in your own Console and Profiler (Part F).

## Notes on the examples

- **Example 7** (`Example07Equality.js`) is plain JavaScript. Run it with `node` or paste it into the Console. It prints `false`, `true`, `true`.
- **Example 8** shows `memo` failing because `{ name: 'Aline' }` is a new object on every render. `Example08FixedStableObject.jsx` fixes it by declaring the object outside the component.
- **Example 3** uses `<ThemeContext value={...}>`, which needs React 19. On older versions, use `<ThemeContext.Provider value={...}>`.
- **React Compiler** is a separate setup. If you enable it, your Console logs may differ because it memoizes automatically.