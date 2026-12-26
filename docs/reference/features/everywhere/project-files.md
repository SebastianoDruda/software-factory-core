# The project files the core owns

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [Setup](setup.md)

**Type:** Reference · Answers: which files at the top of a project are the core's, and what is in them?

## The project files the core owns

Some files at the top of the project are the core's: setup writes them, and
every `software-factory upgrade` writes them again, the same way in every
factory, so all are on the same page. What the team wants differently goes in
a place of its own, never by editing the core's
([decision 0015](../../../decisions/0015-the-core-overwrites-what-it-owns.md)).

- **`lefthook.yml`,** the git hooks, whole (it says so at its top), which
  `npm install` at the top sets up:
  - **before a commit:** `software-factory check-format` on the staged
    files, which runs the `format:check` of each product they are in,
    `software-factory check-size` on them (files stay small, so parallel
    cards don't collide: [decision 0069](../../../decisions/0069-files-stay-small.md)),
    and `software-factory check-docs` when a page changed, and a refusal of
    copies a merge or an edit left behind (`a.md.orig`, `a.md~`,
    `a_BACKUP_123.md`);
  - **before a push:** `software-factory verify --pushed`, which runs the
    `verify` command of each product changed by the pushed commits no
    remote has yet (a new branch counts only its own). When the builder
    pushes the commit its checks have just passed, the hooks before the
    push are skipped (`--no-verify`, the team's own included), so
    nothing runs twice. When a commit hook changed the work after the
    checks, they run, told the commit the checks ran on
    (`SOFTWARE_FACTORY_CHECKED`), and this check looks only at what
    changed since;
  - **after a pull or merge** that changed the top `package.json` or
    `package-lock.json` (such as an upgrade to a new core): `npm install`,
    so what runs is what the project asks for. A running factory needs a
    restart to use a new core.

  It ends by taking in (`extends`) the team's own hooks,
  `factory/hooks.yml`: the team's file, made from a short template when it
  is missing and never changed by the core.

- **In `package.json`** (made when missing): the core pinned, lefthook at
  the core's version, and the scripts `prepare` (`lefthook install`, only in a git copy of the
  project, so an install without git, as on a server, still finishes),
  `verify` (every product's `verify`, then the knowledge base's checks),
  `check:docs` and `check:format`. The rest is the team's.

A `lefthook.yml` the core did not write is kept as
`factory/hooks-before-<version>.yml` (not taken in), and the owner is told to
bring the team's own hooks into `factory/hooks.yml`; a script the core
replaced is named with its old value. `software-factory check` says when one
of these files was changed by hand.

Lefthook is the one hook system
([decision 0033](../../../decisions/0033-lefthook-is-the-one-hook-system.md)):
where husky is still in the project's top or a product's folder (`.husky/`,
the `husky` package or key, a `prepare` that runs it, git's `core.hooksPath`
into `.husky`), setup and every upgrade remove it. Its hooks' commands that
the core's `lefthook.yml` does not run go into `factory/hooks.yml` as jobs
named `<hook> (from husky)`; when that file has the same hooks already,
they go in `factory/hooks-from-husky.yml` for the owner to bring over.
`software-factory check` says where husky is still there.
