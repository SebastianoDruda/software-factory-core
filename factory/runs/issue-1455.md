## A second press on Take back no longer says it failed

Pressing **Take back** or **Put back** twice now does it once, with no message. The button spins until the list on the page is up to date.

![The finished list: Take back spinning while the list is read again](issue-1455-busy-1280.png)

![The same on a phone](issue-1455-busy-375.png)

**Made to happen first**, before the fix, in the running page with made-up tickets:

- **Passed on and finished:** a plain double click sent two requests (200, then 409) and showed "There is nothing to take back."
- **With Bolt:** a plain double click was already held. A second press 200 ms later, with the list slow to be read again (slowed to 1.5 s in the page), sent a second request (409) and showed the message.

![Before: the message after a double click](issue-1455-before.png)

**What changed**

- The **Take back** and **Put back** buttons under "Passed on and finished" are now the usual quiet button, grey instead of a blue link.
- Every arranging action on Signals now waits for the new list before it lets go. This closes the gap under With Bolt and on an opened ticket.

**Checked**

- [x] Take back under "Passed on and finished", computer and phone width: one request, spinner, no message
- [x] Take back under With Bolt with a slow list: one request, no message
- [x] Put back on a dismissed ticket and on a put-away signal: one request on a double click, no message
- [x] A refused send shows its message and the button comes back (test)
- [x] New tests in `pressed-button.test.ts` for Take back and Put back failed without the fix and pass with it
- [~] Take back on an opened ticket: gets the same wait, but I did not press it in the page

**Noticed, not fixed**

With two tickets under With Bolt and a fast server, the next ticket moves up under the pointer. A second click 150 ms later then takes that one back too. It is now card #1501.
