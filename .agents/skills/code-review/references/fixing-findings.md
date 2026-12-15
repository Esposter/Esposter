# Closing a finding so the next review cannot reopen it

Read when a round has reported — deciding whether another is owed, and applying the fixes — not while running the
review itself. Paste it into the prompt whenever a fix round is delegated. The lanes, the trigger rule and the
report shape are `SKILL.md`'s; this page is everything after the table.

## The stop rule

**A review is a loop that reviews its own fixes, and it ends at a round that confirms nothing.** Round one reads the change. Every confirmed finding, whatever its severity, is fixed in that round. Round two reads **only what round one's fixes changed** — `git diff <the commit round one read>..HEAD`, plus one hop out of each seam a fix touched — and fixes what it confirms in turn. The loop repeats, and the review is converged for this change when a round over the last fix delta confirms no finding in either lane. The report names how many rounds it took.

Why it ends: each round's window is the previous round's fix delta, which is smaller than the window before it, and a defect class that comes back is handed to an enforcer instead of being found a third time (`sweeps` skill, "Shrinking beats re-running"; `invariants` skill's ladder), so the supply a round can find falls. A round that finds as much as the one before is not converging, and a further round is not the answer: look for the cause the findings share, fix that at the highest rung that catches every instance, and split a window that is too wide to read properly.

**Never re-read the window a round already read.** Resampling the same range at the same depth is what made minor findings look unbounded, and it finds the same ranking again. A later round goes one hop further out from the fixes or narrows to the files they touched, so the reading is deeper per file and never wider.

The loop runs per chunk of a change (`AGENTS.md`, "Finishing a change"), so a round reads a diff one context can read properly.

## Fix, verify, commit

1. Verify each finding against current HEAD before fixing — post-merge findings can be stale — and check it against the written record (`SKILL.md`, "The written record wins").
2. Fix confirmed findings, per "Order of work" on this page.
3. Run this page's regression checklist over your own fixes **before** verifying.
4. **No confirmed finding stays open.** Each is fixed in the round that confirmed it, with the best architectural fix rather than a local patch: the primitive both twins call, the signature change a hook needs, the dead path deleted, however much it touches. A finding the code shares across a tree is fixed across the tree, with an enforcer where one can hold it (the `sweeps` skill). A finding that turns out to argue with a settled choice is refuted, not deferred (`references/written-record.md`). "Noted", "left for later" and a proposal for the fix are not dispositions, because a finding that lives only in a report is re-found by the next round. A delegated fixer that reports a ruling it could not carry out hands it back, and the main session rules it the same turn and sends it down again.
5. Verify with the tests over the paths touched, backgrounded per the `running-checks` skill — typecheck and lint are CI's on the push — then commit per the `git` skill and push `ai/queue` (`review-queue` skill).

## Why the checklist exists

The dominant defect class on a re-review is not a missed bug — it is a **regression from the previous round's fixes**, usually at the seam where two independently-tested features meet. Each feature's tests stay green because each is right alone, so a round that adds one test per fix still leaves the seam untested.

**A crossing test is required of any fix that edits a line an earlier fix wrote.** `git log -L <range>:<file>` names the features to cross; the last round's fix commits are the cheapest place to find the next seam.

## Order of work

Root-cause fix → converge the call sites onto the primitive → docs and skills → **then** one check pass over the finished tree. Never interleave the checks: a session that spends its budget on a fixture's missing field ships the symptom fix and queues the root cause.

**A fix inside an unswept unit sweeps the files it touches first.** The `sweeps` skill ("Draining beats scheduling") applies to a review's fixes like any other change: before editing, check the ledgers whose `Scope` reaches the file (`.agents/ledgers/README.md`), and if its unit is still `—`, the sweep of those files goes in its own commit ahead of the fix. Nothing in the review flow surfaces this, so it is the step a round skips — and a tree no ledger's `Scope` reaches at all is a finding in its own right, not a clean result.

**Deleting the compensating code is part of the fix.** When the root-cause fix makes a wrapper, guard or flag unnecessary, it comes out in the same change — a wrapper left behind is one someone must remember to apply, which is the defect class just removed.

## Why a fixed finding comes back

Each entry below shipped, passed its own new test, and was found again one round later. A finding tagged `regression` or `reopened` is almost always one of them.

**Coverage**

- **Fixed N−1 of N sites.** An invariant is not applied until every site holds it. **Collapse the sites onto one primitive that cannot be half-applied** rather than copying the fix and its test into each — the duplication is why it drifted, and per-site tests only pin the drift. Then one test covers the behaviour and the call sites need only wiring tests.
- **The claim was never pinned by a test.** A commit message describing behaviour the code does not have is a claim. Every fix lands with a test that fails against the pre-fix code.
- **The fix lives in this skill tree, which no test can pin.** A review instruction has no suite, so the only thing that stops it drifting is the meta pass (`references/meta-pass.md`) and the next round reading it. State the rule with the evidence that produced it, so a later reader can tell a lesson from a preference.

**Guards and thresholds**

- **Bought the guarantee by exempting one value from an existing guard.** The value a fix wants to exempt is characteristically the one another actor just wrote. Name the guard and what it protects; where the protection is real, defer the work instead and write the deferral down. An exemption that must ship lands with the test that **crosses** it — the guard's own case, plus the exempted value under exactly the condition the guard exists for. This is the most common way a fix round opens a worse hole than it closed.
- **The new guard's fallback fires exactly when the guard matters.** "If this resolves to nothing, use the raw input" — and the empty case _is_ the case the guard was built for, so the bound holds on every run that did not need it. A fallback must be at least as loud as the guard: name the empty case out-of-scope, or fail.
- **The threshold cannot tell a low answer from no answer.** A confidence floor or freshness cut-off filters on a field a crashed or skipped step also leaves behind, so the gate deletes the evidence on exactly the degraded runs. Gate on whether the producing step ran, and let the no-answer case through carrying its reason.
- **A guard was added and existing mocks walk into it.** Suites that stubbed the guarded value with the now-rejected input assert the guard instead of their subject — sometimes only on one platform. Adding a guard means grepping every mock of the value it guards, and collapsing them onto one shared fixture.

**Ordering and dispatch**

- **Moved a step into a path that takes the same resources in the opposite order.** Merging a job into an existing write path is usually right, but the job held its locks alone and the host path holds someone else's first — so the merge creates a second lock order. Nothing fails in a test; it surfaces as an intermittent abort on whichever side loses. **A resource order is a global invariant: write it down once and make every path obey it**, and where it forces a step earlier than reads naturally, say in the comment that the ordering is why.
- **Registered the new participant in a dispatch keyed on something it never carries.** The entry looks complete and can never be read, which is worse than its absence — the gap is invisible to the next reviewer. Trace one real value from producer to lookup before adding the entry.
- **Keyed a merge on fewer fields than the thing it merges varies by.** A dedupe or group-by on the obvious identity discards a whole deliverable when the values differ along a dimension the record keeps separate, and stamps the survivor with the loser's label. The key is every field a consumer distinguishes.
- **Added a step ahead of a loop that addresses `HEAD` by shape.** A merge folded in before a retry that drops `HEAD~1` changes what `~1` names — the merge's first parent is the commit the loop meant to keep, so the drop removes the fold and the loop's count runs one behind the tree, with every test green because none ran on a merged head. A relative ref is a claim about the shape of history at that line; a step inserted upstream of it rewrites the claim silently. Order the new step after the loop, or make the loop address the sha it built rather than a distance from the tip.

**Root cause vs compensation**

- **Picked a side of a guess the code cannot make.** Is the blob missing or is its presigned URL expired; is the cache entry abandoned or mid-run. Both sides are wrong for the other case, so the next review confirms the opposite finding on the same lines forever. **Name the missing fact and record it at the moment it is known**, then the decision reads a fact instead of guessing. "Flip the flag / trust the other signal" is this entry until proven otherwise.
- **Compensated for another fix instead of removing it.** A finding says a mechanism strands data; the fix adds a sweep that goes and finds it — closing the finding and adding a polling loop forever. Ask what opens the window before building anything that closes it. A compensator is right only when the cause is load-bearing, and then it says so in the same commit.
- **Deleted the mechanism, kept the artifacts only it justified.** Its index, registry entry, config knob and comments each read as a claim that it still exists, and a later review reports them one at a time. Grep from the comments that name it out to the indexes and constants whose only reason was its query, and remove them in the same change — including the schema ones that cost a migration.

**The record**

- **The record still describes the old behaviour.** Docs and skills are the tiebreaker a verifier greps, so a stale line argues _for_ reopening. The doc edit is part of the fix that changed the behaviour.
- **A comment asserted a mitigation that does not exist.** "A stray entry is swept by X" reads as a closed loop to every later reader, which is what stops anyone looking. Either the mechanism exists and a test pins it, or the comment says plainly that nothing reclaims it.
- **Wrote a guarantee the code does not keep on every path.** A promise is a claim about every early return, dead-agent branch and mode the author did not have open. Grep those paths first, and either fix them in the same change or state the exception.
- **Restated a number the code could publish.** A count, formula or threshold in prose has no way to fail, so it fails silently and forever, and the next fix re-states today's reading. **Make the code emit the value and have the record point at the field**; where it cannot, write where to re-check it rather than the reading.
- **Restated a rule beside the thing that owns it instead of calling it.** A second ordering, a second copy of a comparison, a re-derivation the caller already resolved — each diverges the moment either side is touched, with both sides' tests green. Call the owner; where there is no owner, make one. "The same ordering as X" in a comment is the tell.
- **Checked the claim against vendor documentation instead of the deployed resource.** Sound from the docs, wrong about a system that has run for months. One read-only query settles it — and the verified state goes into the record with the command that produced it.
- **The decision was deliberate but written nowhere.** Undocumented, it reads as a defect on every run. Write it **with its consequence named** ("nothing enforces this; an unterminated chain fails silently"), which is what ends the argument rather than inviting it.
- **The new entry beside a configured one inherited the default its sibling overrides.** Copied for shape, not for the comment explaining the override. Assume a sibling's override is load-bearing until its comment says otherwise.

**This list is append-only, and extending it is part of applying a fix.** When a `regression` or `reopened` finding matches no entry, the round is not done until the new cause is written here in the same shape: what the fix did, why the next review re-finds it, and the remedy that ends it rather than alternating it. A cause that stays unwritten is re-derived, half-remembered and re-shipped every round.
