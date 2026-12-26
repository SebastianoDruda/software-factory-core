# Keys a product needs

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: what happens when a product needs a key or a test account only its owner can get, where the owner sets it, and who gets it?

The builder does not stop for it: it names it in the product's `product.json`
under `setup` (the setting, a name, why, the owner's steps, the page where it
is made, the card), builds with a stand-in or a made-up twin, and carries on
([decision 0047](../../../decisions/0047-the-factory-asks-for-a-products-keys.md)).
Each entry says what it is for:

| For (`for`)                | Kept in                                   | Given to            | Without it                                    |
| -------------------------- | ----------------------------------------- | ------------------- | --------------------------------------------- |
| The app (`app`, default)   | the product's own `.env`, ignored by git  | the owner's app     | that feature doesn't work for real people     |
| Only for trying (`trying`) | Kobble's home folder, outside the project | a card's trial copy | the made-up twin; the rest stays an open line |

An entry for trying may also say `secret: false` (a project's name), `testKey`
(how a test key starts: any other is refused) and `reaches` (the service's
hosts, the only ones a trial copy with it can reach, see
[closed copies](copies/closed-copies.md); only those the owner saw when saving).

What is not set shows above the columns under **Needs setup**, and, for
trying, already from a card's copy or branch, until the card is merged or
closed. **Set it up** opens a
popup from the factory itself, with no agent: what it is for, the steps, the
page and a field. A running app starts again with a new key; a trial copy gets
its value at its next start. **Not now** hides an entry for trying; nothing
waits for it. **Settings › Connections › Product keys** lists every entry and
**Change** replaces a value. The page never gets one back. No agent reads a
key: copies get no `.env` of the owner's, and Claude sessions may not read the
folder for trying.

**Needs setup** also holds a missing [phone simulator](checks/phone-simulator.md).

- The builder never pushes to main and never skips the git hooks. It merges
  only with Auto-merge or your Merge, only its own pull request, and
  only once every check passes on the newest main.
- Nothing in the builder, the card panel or Resolve names a code host.
- Work whose checks fail is never pushed.
- A product's key never reaches an agent: it is only in the owner's
  `.env`, which no working copy gets, and the page only learns that it is
  set.
