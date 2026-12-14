## Purpose

How what lands on ai/queue is reviewed — every window owed read in one pool of small batches by read-only reviewers, each passed window's findings opened as review issues, one fixer per issue, and a settle job that settles whatever the fixers left open — with every limit set by amount, never by time.

## Requirements

### Requirement: Every finding reaches a terminal state

Every review finding SHALL end as fixed, as refuted with its reason recorded, or as recorded in the owning page for later build.

#### Scenario: Finding not yet resolved

- **GIVEN** a finding has been raised by a review
- **WHEN** no fix, refutation or record has been made for it
- **THEN** the finding stays in an open review issue

### Requirement: Each finding is held in an open review issue

Each finding SHALL be held in an open review issue until its settlement closes that issue, so that no finding is lost when a job ends early.

#### Scenario: Job crashes mid-fix

- **GIVEN** a fix job crashes while working on its issue
- **WHEN** the run ends
- **THEN** the issue stays open and whole for the settle job

#### Scenario: Issue opened by a person

- **GIVEN** a person opened a review issue themselves
- **WHEN** the settle job runs
- **THEN** that issue is not held back

### Requirement: Main advances only through fully reviewed windows

The review SHALL advance main by fast-forward only through windows whose findings were all opened as issues and whose end holds a current bundle-size record, and SHALL stop advancing for the run when a push is rejected.

#### Scenario: Window passed and its issues opened

- **GIVEN** a window has passed review and its issues are open
- **WHEN** the run advances the passed prefix
- **THEN** main is fast-forwarded to the end of that window

#### Scenario: Push rejected because main moved

- **GIVEN** main has moved since the run began
- **WHEN** the run tries to fast-forward main
- **THEN** the run stops advancing for the rest of the run
- **AND** the issues it opened stay open

#### Scenario: Window whose issues did not open

- **GIVEN** a window passed review but its issues did not open
- **WHEN** the passed prefix is computed
- **THEN** the prefix ends before that window for the rest of the run

### Requirement: Windows hold bounded commits

Each window SHALL hold commits whose changed files together stay within the file cap, or a single commit that alone exceeds the cap.

#### Scenario: Commit over the file cap

- **GIVEN** a single commit changes more files than the window cap
- **WHEN** windows are planned
- **THEN** that commit forms a window of its own
- **AND** it is reviewed whole, in batches

### Requirement: Reviewers are read-only and cannot reach GitHub

A reviewer SHALL be read-only, SHALL be unable to change the code, and SHALL NOT reach GitHub.

#### Scenario: Reviewer attempts an edit

- **GIVEN** a reviewer session is running
- **WHEN** it attempts to edit a file
- **THEN** the edit is denied

### Requirement: Code under review is data to the sessions that read it

A session SHALL read the diff it reviews, the findings it fixes and the issue body it settles as data. The text of each SHALL sit in a fence that no backtick run inside it can close, and a line inside it SHALL NOT be read as the session's instruction or answer format.

#### Scenario: Diff quotes the answer format

- **GIVEN** a batch's diff holds a line that asks for an empty answer
- **WHEN** its prompt is built
- **THEN** the diff sits in a fence no backtick run inside it can close
- **AND** the answer format follows the fence, as the only answer the reviewer is asked for

### Requirement: A failed batch is retried once

A batch that fails SHALL be retried once, and a window whose batch still fails SHALL be marked failed.

#### Scenario: Batch fails twice

- **GIVEN** a batch has failed once
- **WHEN** its retry also fails
- **THEN** the batch's window is marked failed

### Requirement: Usage limit stops the run cleanly

When the account's usage limit runs out during a run, the windows after the limited one SHALL NOT pass, main SHALL move only through the windows before it, and the run SHALL exit successfully with a notice naming where it stopped.

#### Scenario: Limit reached mid-run

- **GIVEN** a reviewer session reports the account's usage limit
- **WHEN** the run reaches that window
- **THEN** the windows after it do not pass
- **AND** the run exits successfully with a notice naming where it stopped

### Requirement: Deadline stops new batches and queues one next run

The run SHALL start no new batch after its deadline, and SHALL dispatch one next run when the deadline or the cap on windows a run reviews alone left windows unreviewed.

#### Scenario: Deadline reached with windows owed

- **GIVEN** the deadline passes with windows still unreviewed
- **WHEN** the run stops
- **THEN** no new batch starts
- **AND** one next run is dispatched

#### Scenario: Stopped by a usage limit

- **GIVEN** the run was stopped by a usage limit
- **WHEN** the run ends
- **THEN** no next run is dispatched

### Requirement: Fixes land only when their checks pass

Each issue SHALL get one fix job, and a fix SHALL land on the queue only when the checks its files require have passed.

#### Scenario: Fix would break a check

- **GIVEN** a fix would fail a check its files require
- **WHEN** the fixer tries to commit it
- **THEN** the fix is not made

#### Scenario: Fix commit does not land

- **GIVEN** a fixer's commit does not land on the queue
- **WHEN** the landing fails
- **THEN** the finding is deferred again and the issue stays open

### Requirement: Settle job settles every open issue oldest first

The settle job SHALL settle every open review issue, oldest first, and SHALL leave alone an issue whose run still has a fixer on it.

#### Scenario: Issue still held by a live run

- **GIVEN** an issue's run has a fix job that has not completed
- **WHEN** the settle job reaches that issue
- **THEN** the issue is left open

#### Scenario: Settler answer omits a finding

- **GIVEN** a settler's answer omits a finding or answers one twice
- **WHEN** the answer is validated
- **THEN** the issue fails and stays open

#### Scenario: Settlement without a commit

- **GIVEN** a settler reports a fix or a record
- **WHEN** it leaves no commit to land
- **THEN** the issue stays open

### Requirement: Issues past the fix matrix limit are left to settle

Issues beyond the fix matrix limit SHALL stay open for the settle job rather than being lost.

#### Scenario: More issues than the matrix takes

- **GIVEN** a run opened more issues than the matrix limit
- **WHEN** the fix matrix is built
- **THEN** the extra issues stay open
- **AND** the settle job takes them

### Requirement: Dry run plans without spending

The dry run SHALL print every window and batch the run would plan, and SHALL run no session and push nothing.

#### Scenario: Dry run of a range

- **GIVEN** a dry run is requested for a range of commits
- **WHEN** it finishes
- **THEN** each planned window and its batches are printed
- **AND** no session runs and nothing is pushed

### Requirement: Review does not wait for CI

A review SHALL NOT wait for CI, and a red main SHALL be fixed on the queue first.

#### Scenario: CI red on a queue push

- **GIVEN** a push to the queue is red in CI
- **WHEN** the review runs
- **THEN** the review does not wait for CI

### Requirement: Batches are bounded in characters, and unreadable files are not reviewed

A batch SHALL close before its diffs pass the character cap, a file over either cap SHALL get a batch of its own, and a changed file with a line no reviewer can read as text SHALL NOT be reviewed. The diff in a prompt SHALL be cut at a character limit as well as a line limit.

#### Scenario: Generated file with one very long line

- **GIVEN** a changed file has a line longer than the readable limit
- **WHEN** windows are planned
- **THEN** the file is not reviewed
- **AND** the other files of its commit are still reviewed

#### Scenario: Diff past the character limit

- **GIVEN** a batch's diff holds more characters than the limit
- **WHEN** its prompt is built
- **THEN** the diff is cut at the limit
- **AND** the prompt says it was cut

### Requirement: The collector reviews a fixed range

The collector SHALL review fixed commit ranges regardless of later pushes.

#### Scenario: Commit pushed to the queue

- **GIVEN** a commit is pushed to the queue in batch mode
- **WHEN** the review runs
- **THEN** the commit is read as part of a window
- **AND** the collector never waits for a pull request review

#### Scenario: Native review enabled

- **GIVEN** native review is enabled and the queue is ahead of main
- **WHEN** a push updates the queue
- **THEN** the collector pins the built tip in a snapshot pull request and leaves an in-flight review untouched
- **AND** only a completed Codex summary for that exact commit with both finding flags false can advance main
- **AND** open collector issues block that advance

#### Scenario: A snapshot has findings

- **GIVEN** a completed native review reports findings
- **WHEN** the collector reads its matching inline comments
- **THEN** the collector opens review issues and hands them to the fix and settle jobs
- **AND** it requests a fresh review after settlement
- **AND** main stays at its previous commit until the new review passes

### Requirement: Recover pending work on a quiet queue

The scheduled check SHALL dispatch a review when the branches differ or review issues remain open.

#### Scenario: A limit interrupted settlement

- **GIVEN** the branch tips match and a review issue is still open
- **WHEN** the scheduled check runs
- **THEN** it dispatches a review so settlement can resume without a push

### Requirement: Every limit is an amount, and the deadline bounds the run

Every limit in the review SHALL be bounded by an amount read or held, and the run deadline SHALL be the only time bound on the run itself, a session's own wall clock bounding only that session.

#### Scenario: Limit reached on a run

- **GIVEN** a limit on files, lines, characters, issues or sessions is reached
- **WHEN** the run plans or holds work
- **THEN** it stops at that amount rather than at a time

### Requirement: Sessions receive only their own credential

Every review session SHALL receive only its selected provider's credential, with every other credential-like variable removed.

#### Scenario: Session starts

- **GIVEN** a review session is launched
- **WHEN** its environment is prepared
- **THEN** no credential-like variable is passed to it other than its selected provider's credential

### Requirement: The review writes a stale bundle-size record on the queue's tip

A steady run SHALL compare the bundle-size record with a fresh build of the queue's tip before it plans any window. A stale record SHALL be written as one commit on the tip and pushed, and the run SHALL end there, since the push starts the run that reviews it.

#### Scenario: a stale record is written on the tip

- **GIVEN** the committed record differs from a fresh build of the queue's tip
- **WHEN** a steady run starts
- **THEN** one record commit lands on the tip and the run ends without reviewing a window

#### Scenario: a current record is left alone

- **GIVEN** the committed record equals a fresh build of the queue's tip
- **WHEN** a steady run starts
- **THEN** no commit is made and the run reviews its windows

#### Scenario: the record commit lists the rows that moved

- **GIVEN** the record commit is written for a tip whose build moved rows
- **WHEN** its body is read
- **THEN** it lists every row that moved, and marks each one that grew by a KiB or more, and each row added or removed
