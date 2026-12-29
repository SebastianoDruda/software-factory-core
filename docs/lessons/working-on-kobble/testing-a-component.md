# Lessons: testing what a component shows

[Knowledge base](../../index.md) · [Lessons](../index.md)

**Type:** Reference · Answers: how does a test check what one of the page's components shows?

- **Node's test runner cannot load a `.tsx` file.** Keep: load the component
  with Vite (`createServer` in middleware mode with the `@` alias, then
  `ssrLoadModule`), render it with `react-dom/server` inside an
  `I18nextProvider` with the page's own `i18n`, and read the markup. See
  `packages/dashboard/test/work-dot.test.ts`
  ([card 980](../../../factory/runs/issue-980-still-green-dot.md)).
- **A failing `assert.equal` on a page element can fill the computer's
  memory.** Node writes out the element and everything linked to it to show
  the difference, and the test's time limit does not stop it. Keep: give
  `assert` a number or a yes/no. "It is not there" is
  `assert.equal(screen.queryAllByRole(…).length, 0)`; "this one has the focus"
  is `assert.ok(document.activeElement === field, "the field has the focus")`
  ([card 1371](https://github.com/danielplan/software-factory-core/issues/1371)).
