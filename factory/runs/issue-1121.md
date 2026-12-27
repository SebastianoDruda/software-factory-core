# Kobble's own tests no longer fail by chance on a busy computer

Two faults in how the tests are set up made correct code turn red. Both are fixed. Nothing changes in the product itself, and nothing needs doing by hand.

**What was wrong**

- **A stalled test gave up on its own server.** Node allows 250 ms to connect to `localhost`. A busy computer can stall a test for longer, which then reports `fetch failed` although the server is fine. Test runs now allow 30 seconds. An address nothing listens on is still refused at once.
- **A test run started by a test waited for room of its own.** Each test run reserves a few ports. When other cards' tests held them all, the inner run waited until the outer test ran out of time. It now uses the outer test's ports.

**Seen and checked**

- [x] The single test file tests (#1061, #1062)
  With only one set of ports left free, the first of them failed after 300 s. With the fix all three pass in 2 s.
- [x] The Expert's test (#1095)
  It failed here once in 60 runs on one processor core, as did a second test in the same file, both with `fetch failed`.
- [x] The Testing page's test and the Start over test
  These did not fail by themselves here. With a stall forced during each connection, 10 of 21 tests in the three files failed, among them the Expert's, "a plan Mimic cannot write says so" and the Start over button. With the fix all 21 pass.
- [x] A new test for each fault
  I watched the connection test fail without its fix. The ports test checks that the inner run uses the outer one's ports.
- [ ] All tests together
  I ran the test files around these changes, not the whole suite. The factory runs it next.

**What I'm unsure about**

- The reports for the Testing page and Start over did not include the error. The cause above fits them, but I can't prove it is what happened then.
- Node's own crash is not fixed: it is no fault of a test, and the lesson page says how to recognise it. The two reports that name no test can't be traced.
- These faults are in the tests, so there was nothing to see in the running Kobble. I looked for them by running the tests.
