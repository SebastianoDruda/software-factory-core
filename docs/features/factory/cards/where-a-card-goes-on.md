# Where a card goes on

[Knowledge base](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: after a pause, a question or a fault, which step of the build line does a card go on at?

A card goes on at the step it stopped at. What Bolt and Mimic did before that
step is not done again.

| It stopped at                                    | It goes on at                  |
| ------------------------------------------------ | ------------------------------ |
| Build, Quick check, Mimic tries it, a later step | that step                      |
| Fix the quick check, Fix the checks              | the check, which runs first    |
| Resolve conflicts                                | Build                          |
| A check still red after all its rounds of fixing | Build: the answer may ask more |

At a check that was being fixed, the fix saved so far may be enough. If not,
Bolt gets a fresh report, with its three rounds anew.

After your own [Pause](stuck-and-paused-cards.md#when-you-press-pause), press
**Resume** to go on there. Write something else on the paused card and it starts
at Build, which reads it.
