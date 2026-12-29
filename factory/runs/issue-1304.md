# The demo shop's front page lists its items again

The front page of the demo shop said "The data could not be loaded". It now lists the shop's items. The cause was the one in the plan: the demo's made-up Orders service had no answer for the list the page asks for.

Before:

![The shop before: the data could not be loaded](issue-1304-before.png)

After, on a computer and on a phone width:

![The shop after: three items](issue-1304-after.png)

![The shop on a phone width: three items](issue-1304-phone.png)

- [x] The fault seen in the running demo shop before the fix (404, "The service sent incomplete data")
- [x] The front page shows three items on a computer and on a phone width
    Seen in the everyday situation. The demo project was made before the change, so I copied the new Orders files into it and restarted the service.
- [x] Every situation has its items, and in "Sold out" every item says so
    Checked through the service's answers, and by a test that asks for every situation.
- [~] The shop's prototype shows the same items
    Its data step reads the new table and passes the page's own check in all four situations. I did not open the prototype on screen: the demo had none ready to start.
- [x] The made-up world's check and the near checks pass

What differs from the plan: "Monday for a bakery" has only two products, so it lists two items. One existing test listed the demo's tables by name and now includes `items`.

Nothing a company has to do: only the example company changes.
