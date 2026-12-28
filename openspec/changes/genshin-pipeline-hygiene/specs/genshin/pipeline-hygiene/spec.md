## ADDED Requirements

### Requirement: An export holds no absolute machine path

Portable maps and records SHALL identify files by relative paths. The map command SHALL keep installation links and the tool's machine-bound CAB map in local working directories.

#### Scenario: The merged CAB map holds portable paths

- **GIVEN** shard maps with machine-local roots and native separators
- **WHEN** the CAB maps are merged
- **THEN** the result uses the logical blocks root and forward-slash block paths

#### Scenario: A block link resolves under another data root

- **GIVEN** a local block directory and a shard linked to it within the same root
- **WHEN** the enclosing root is moved
- **THEN** the shard's block link still resolves

#### Scenario: A copied asset map rebuilds the index

- **GIVEN** a newly merged asset map moved to another directory
- **WHEN** the asset index is rebuilt from that map
- **THEN** each index row still names the same block relative to the blocks directory

#### Scenario: An unsupported source leaves the current index intact

- **GIVEN** an existing index and an asset map containing an absolute source path
- **WHEN** the index is rebuilt from the map
- **THEN** the rebuild fails and leaves the existing index intact

#### Scenario: Every machine folder derives from its root

- **GIVEN** the cache, parity, tools and fleet folders
- **WHEN** each folder's default is read
- **THEN** each begins at the one data root

### Requirement: A record has one writer

Every record the references pack or a publish takes SHALL have exactly one command that writes it, registered in one table that the pack reads.

#### Scenario: A record has one writer

- **GIVEN** the record table
- **WHEN** each record it lists is looked up
- **THEN** each names exactly one writer command

#### Scenario: A record with no writer is refused

- **GIVEN** a record file that no row of the table names
- **WHEN** the pack is given its path
- **THEN** the pack refuses it and writes nothing

### Requirement: A fit writes its record and its report

A fit SHALL write only its record and the report kept beside it, never a file a person edits.

#### Scenario: A fit leaves the authored world files as they are

- **GIVEN** an authored world file
- **WHEN** a fit publishes its record
- **THEN** the file's bytes are unchanged

#### Scenario: A fit's report is kept beside its record

- **GIVEN** a fit that has run
- **WHEN** its record is published
- **THEN** the report sits beside the record and its SHA-256 is in the publish body

### Requirement: A refit refuses an input that changed since its report

A refit of a published record SHALL refuse to run when the record it reads hashes differently from the hash its report names.

#### Scenario: A refit refuses a record whose hash differs from its report's

- **GIVEN** a report naming a record's hash
- **WHEN** the record's last publish hashes differently
- **THEN** the refit stops and names both hashes

#### Scenario: A refit runs on the record its report names

- **GIVEN** a report naming the current hash of the record
- **WHEN** the refit runs
- **THEN** it runs and its report names the same hash

### Requirement: Re-extracting leaves no stale file

A writer SHALL leave no file an earlier run wrote in a folder it owns, either by clearing the folder before it writes or by building the folder beside its live copy and swapping it in once the run has finished, so that no file an earlier run wrote survives a re-extraction.

#### Scenario: Re-extracting leaves no stale file

- **GIVEN** an extraction folder holding a file the current run no longer writes
- **WHEN** the component is extracted again
- **THEN** that file is gone

#### Scenario: A run that fails leaves the previous export in place

- **GIVEN** an extraction folder holding the export of an earlier run
- **WHEN** the component is extracted again and the run fails
- **THEN** the export is unchanged and no folder of the failed run is left behind

#### Scenario: A writer clears only the folder it owns

- **GIVEN** a folder that a writer does not own
- **WHEN** that writer runs
- **THEN** the files in that folder are unchanged

### Requirement: The fleet copy decides each file by its content

The fleet copy SHALL select regular files by content digest, omit symbolic links to files, list a symbolic link to a folder as that folder, replace each linked folder it writes into on the target with a copy of that folder, and preserve files found only on the target.

#### Scenario: A file of equal size and time but other content is copied

- **GIVEN** a file whose content differs from the target's while its size and time match
- **WHEN** the fleet copy runs
- **THEN** the file is copied

#### Scenario: A fleet listing includes regular files and omits symbolic links

- **GIVEN** a source directory with a regular file and a symbolic link to a file
- **WHEN** the fleet lists its files
- **THEN** the regular file is listed with its digest and the symbolic link is omitted

#### Scenario: A link to a folder is listed as the folder

- **GIVEN** a source directory with a symbolic link to a folder
- **WHEN** the fleet lists its folders
- **THEN** the link is listed as a folder, and the files under it are listed as any other folder's

#### Scenario: A pull into a linked folder leaves the store it leads to as it was

- **GIVEN** a target whose folder is a link into a shared store, and a peer whose file in that folder has other content
- **WHEN** the target pulls from the peer
- **THEN** the target's folder holds the peer's file and every other file the store held
- **AND** the store's own files are unchanged

#### Scenario: A push into a linked folder leaves the store it leads to as it was

- **GIVEN** a peer whose folder is a link into a shared store, and a source whose file in that folder has other content
- **WHEN** the source pushes to the peer
- **THEN** the peer's folder holds the source's file and every other file the store held
- **AND** the store's own files are unchanged

#### Scenario: A repeat listing hashes only changed files even with the modification time restored

- **GIVEN** a local directory listed once and a valid digest cache
- **WHEN** one file is rewritten with the same size and modification time but a new change time
- **THEN** the next listing hashes that file again and reuses the other files' digests

#### Scenario: A file changed within the racy window is hashed again on the next listing

- **GIVEN** a file whose change time is at most two seconds before the listing starts
- **WHEN** that listing hashes it and the next listing runs after the window closes
- **THEN** the next listing reads the bytes again before caching their digest
- **AND** a later listing can reuse the digest while the file stays unchanged

### Requirement: The lock check fails on a difference from the committed lock

The data verify command SHALL fail when the generated lock differs from the committed lock.

#### Scenario: Verify fails when the lock differs from the committed lock

- **GIVEN** a publish that changed the generated lock
- **WHEN** verify runs
- **THEN** it fails and names the keys that differ

#### Scenario: Verify passes when the lock matches the committed lock

- **GIVEN** a generated lock equal to the committed lock
- **WHEN** verify runs
- **THEN** it passes
