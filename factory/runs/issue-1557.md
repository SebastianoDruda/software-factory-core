# #1557 A held port no longer reads as free on a busy computer

A part now starts only when its port **refuses** a connection. A slow or missing answer no longer counts as free.

I tried it on the demo project's System page. For this I gave the Till a port of its own and an extra port, and held the extra one. The computer was very busy the whole time (load about 100 to 215), though not because of me.

A held extra port stops the start and says where the holder runs:

![The Till did not start: its extra port is used by the Orders service, whose folder is named](issue-1557-held.png)

A held port that gives no answer at all, which the old code would have called free:

![The Till did not start: Could not tell whether address 27311 is free, with Try again](issue-1557-could-not-tell.png)

## What I saw

- [x] A part does not start over a held extra port

  On the page: started Orders, then pressed Start twice on the Till. It showed the port and the Orders folder. After stopping Orders, Try again started the Till.

- [x] The same holds with ten parts at once on a very busy computer

  I ran Build's ten-part script again for one round (load about 150): all ten were refused, none started over a held port.

- [x] A port with no answer stops the start and says it could not tell

  I held a real port that stopped answering. The Till did not start, Technical details showed why, and Try again started it once the port was free. When the silent holder ran in another folder, the message named that folder.

- [x] A second Kobble does not start when the first one's port is silent

  It said "Kobble is already running on this project" and ended.

- [~] "Says who holds it" on a very busy computer
  <!-- software-factory:needs mac -->

  Every part was refused, but only 1 of the 10 named the folder. The other 9 said "used by another program", because macOS's `lsof` did not answer in time. A port that could not be told and has no known holder says "Could not tell".

- [~] A running part keeps its light, and a GitHub relay is not stopped, on a slow answer

  Checked by their tests only (they pass), not seen in the running product.

## Cause, as Build saw it

Before the fix, parts showed **running** over a held port. Each had a knock that ran out of time (`port 22851 127.0.0.1 time limit reached after 8351 ms (answers free)`). One reason: on macOS Kobble stands still while it waits for `lsof`, so its time limit ran out before it heard the answer. I did not repeat the old behaviour myself.

## What differs from the plan

- Besides the third answer "not known", an answer that came in while Kobble stood still is heard before the time limit counts.
- Kobble still stands still while it waits for `lsof`. That is its own card, #1573.

Nothing to do by hand for a team.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsystem%22%2C%22setUp%22%3A%22%22%7D -->
