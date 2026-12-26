# Lessons on the Factory

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Lessons](../index.md)

**Type:** Index · Answers: which traps have we hit building cards?

<!-- Written from the pages by `npx software-factory check-docs --write`: the order is kept, a new page goes last. -->

- [Lessons from adding a step to the build
  line](a-new-step-in-the-build-line.md): what does a new step of the core's
  build line touch, and which traps came with the first one added after the line
  was set (`check-main`)?
- [A job on several cards](a-job-on-several-cards.md): what did a job over
  several cards trip on?
- [Lessons from reading an agent's answer](an-agents-answer.md): what do we
  watch for when the factory reads an agent's answer, or asks the agent about
  it?
- [Lessons: links to files the factory wrote](links-to-built-files.md): which
  traps did the links in a pull request and on a card show once their branch was
  deleted?
- [Lessons on proving what a card promises](prove-every-promise.md): what went
  wrong when a card passed without anyone seeing what it promised, or stopped
  although it was fine, and what do we keep?
- [Lessons about pushing and git's hooks](pushing-and-hooks.md): what have we
  learnt about pushing through a repository's git hooks, and about git in the
  cards' copies?
- [Reading the board](reading-the-board.md): what must a new kind of comment, or
  a new fact read from a card, take care of, so the builder's rules and its
  cache keep working?
- [Lessons: ready cards](ready-cards.md): which traps did making a card Ready
  only when no owner decision is left show?
- [Lessons on resuming a stuck card](resuming-a-stuck-card.md): where does a
  card's job go on after the owner answers, a pause or a revert, and why does
  the check not guess?
- [Lessons: a card in Review, tried for real](trying-a-card-for-real.md): what
  did making "Try it" and "needs a live AI is no reason" teach about what the
  check is told, and about starting a copy for the owner?
- [Lessons: a wait that repeats](waits-that-repeat.md): what goes wrong when a
  card waits, is tried again and still has to wait, and how is such a wait seen
  for real?
- [Lessons on what Mimic cannot try](what-the-check-cannot-try.md): what went
  wrong when a card needed a sign-in or a live AI the copy lacks, and what do we
  keep?
- [Lessons: a server in a reused copy](servers-in-a-reused-copy.md): why can a
  feature check in a reused copy see an earlier card's server, and how is that
  told apart from a broken build?
