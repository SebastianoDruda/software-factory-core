# The demo keeps the builders' throwaway files out of pull requests

A card built in the demo no longer commits what Bolt put in `factory/scratch/`. Test pictures, prototype pictures and chat pictures stay out too. The second demo project (Portal) is made the same way, so it has the same fix.

- [x] The cause is as planned: the demo's own `factory/.gitignore` named none of these folders.
- [x] A new test fails without the fix, naming the four missing folders, and passes with it. It also fails if a set-up project later gets a new ignore line and the demo does not.
- [x] In a freshly made demo, a copy like a builder's, with a picture and a browser log in `factory/scratch/`, commits only the real change.
- [x] The demo's made-up cards and signals are still in its first commit.
- [ ] Card #49 built by Bolt, with its pull request and "Looking back" read.
    The demo running for this step was made before the change, and a restart keeps it. A demo made from this branch has the fix.

A demo that is already running picks up the fix when it is next made afresh. Branches that already hold scratch files stay as they are.
