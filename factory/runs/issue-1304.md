# The demo shop's front page lists its items again

The front page of the demo shop only said "The data could not be loaded". It now lists the shop's items. The cause was the one in the plan, and it is corrected, not covered up: the demo's made-up Orders service had no answer for the list the shop's page asks for. The page itself is unchanged.

Before:

![The shop before: the data could not be loaded](issue-1304-before.png)

After, on a computer and on a phone width:

![The shop after: three items](issue-1304-after.png)

![The shop on a phone width: three items](issue-1304-phone.png)

- [x] The front page of the demo shop lists items, on a computer and on a phone width
    I pressed Start all on the demo's System page and opened the shop. Three items, nothing sticks out sideways on the phone width, no errors in the browser. The before picture was taken before the fix.
- [x] It works with every made-up situation, and in "Sold out" every item says so
    I switched the running service through first visit, everyday, monthly buyers and sold out, and reloaded the page each time.
- [x] The shop's prototype shows the same items
    I started the shop's live prototype on the made-up world and read its front page in all four situations. I served the world to it myself, from the copy's world files, in place of the factory.
- [x] The made-up world's check and the Orders start test pass

"Monday for a bakery" (monthly buyers) has only two products, so it lists two items, not three.

Nothing a company has to do: only the example company changes.

This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsystem%22%2C%22setUp%22%3A%22%22%7D -->
