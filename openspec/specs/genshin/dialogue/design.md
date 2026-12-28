# Dialogue

In the game, a conversation is a run of lines on a band at the foot of the screen, each under its speaker's name and written out a character at a time. The Traveler never speaks a line aloud: their replies are offered down the right as choices, even when only one is on offer. The world holds a conversation the same way the game's data does, as a graph of lines, and runs it with a few pure functions. A screen draws it, and a host wires the clicks, keys and timers to it.

## How it works

The arrow keys, F and Space follow the [screen shortcut rules](../controls/design.md). Holding the key that opens a conversation cannot advance a line or choose a reply through keyboard repeat.

```mermaid
flowchart TD
  START["A talk starts at its first line, unwritten"] --> WRITE{"Line written out whole?"}
  WRITE -->|"no: click, F or Space"| WHOLE["The line shown whole"]
  WRITE -->|"no: the reveal's time runs out"| WHOLE
  WHOLE --> OFFER{"Its next lines are replies?"}
  OFFER -->|"yes"| CHOOSE["Replies offered; a click, or F on the lit one, chooses"]
  CHOOSE --> FOLLOW{"The reply is followed by more replies?"}
  FOLLOW -->|"yes"| OWN["The reply stays on screen as the Traveler's line"]
  OWN --> CHOOSE
  FOLLOW -->|"no"| NEXT
  OFFER -->|"no: click, F or Space"| NEXT{"Anything follows?"}
  NEXT -->|"yes: the first"| START2["The next line, unwritten"]
  START2 --> WRITE
  NEXT -->|"no"| END["The talk ends"]
```

### The talk graph

A `Talk` holds its lines and the id of the one it starts at. Each line has its own id, the ids of the lines that may follow it and its words' text id. There are two kinds of line:

- **A spoken line** names its speaker's name and title by text id, both empty for a narration and the title empty for a speaker without one, and the voice-over the game files it under, which is empty for an unvoiced line (`packages/genshin-world/src/models/dialogue/TalkLine.ts`).
- **A choice** is one of the Traveler's replies. It carries the mark the game draws beside it: a plain reply or chat, a choice that starts a quest, or one that starts a story quest. These are the names the wiki's transcripts use for the game's marks (`packages/genshin-interface/src/models/DialogueChoiceIcon.ts`).

A talk also names the characters the game begins it on, by their NPC id, none for a talk begun on no one. Both kinds of line have Zod schemas, so a talk that is fetched or generated is checked before it runs (`packages/genshin-world/src/models/dialogue/Talk.ts`, `packages/genshin-world/src/models/dialogue/TalkLine.ts`). The words are never in the graph. A host hands the screen the talk's text map, its words by text id in the reader's language, as [game text](../game-text/design.md) does for the interface's own words.

### Read from the dialog table

`genshin:text quests` reads each carried quest's talks from the community dump's dialog and talk tables (`readTalk`, `scripts/src/services/genshinText/readTalk.ts`), as the [quests](../quests/design.md) page describes, and `genshin:text standing-talks` reads the residents' standing talks the same way. A talk's dialogs are, for most talks, the hundred numbered after its id (1,773 talks whose first dialog resolves start outside it, in `{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/TalkExcelConfigData_0.json` and `{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/TalkExcelConfigData_1.json`), and the talk table ("TalkExcelConfigData") names the characters it is begun on. A dialog the Traveler speaks (`TALK_ROLE_PLAYER`) becomes a reply. Every other dialog becomes a spoken line, its speaker named by the character table's name for the dialog's role id, and titled by the manual text map's `NPC_TITLE_<id>` for that id where the map holds one. A black screen's dialog (`TALK_ROLE_BLACK_SCREEN`, "TALK_ROLE_NEED_CLICK_BLACK_SCREEN" and their `CONSEQUENT_` forms) has a role id the character table does not hold (the id is empty or a "BLACKSCREEN" key in `{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/DialogExcelConfigData.json` lines 506831 and 3590984, and `{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/NpcExcelConfigData.json` holds none of them), so it has neither, and that empty speaker is what marks it a narration: the schema keeps no field of its own for one. The titles' words are published in every language with the quests' other words.

### The runner

Where a talk stands is a `TalkProgress`: the id of the line on screen, empty once the talk has ended, and whether its words are all written out. Four pure functions move it:

- **`advanceTalk`** is a click, F or Space (`packages/genshin-world/src/services/dialogue/advanceTalk.ts`). A line still being written out is shown whole. A whole line goes on to the first of its next lines, as the game would pick one by a quest's state. A line nothing follows ends the talk. A line that offers replies waits, and an ended talk stays ended.
- **`chooseTalkLine`** chooses one of the replies on offer, and refuses one that is not on offer (`packages/genshin-world/src/services/dialogue/chooseTalkLine.ts`). The talk goes on down the reply's branch, or ends where nothing follows it. A reply followed straight by more replies stays on screen as the Traveler's own line while the next ones are offered.
- **`getTalkChoices`** gives the replies a line offers: those of its next lines that are choices (`packages/genshin-world/src/services/dialogue/getTalkChoices.ts`).

### On screen

`DialogueScreen` in `genshin-interface` draws a talk's state and nothing else (`packages/genshin-interface/src/components/DialogueScreen/Index.vue`). It shows the speaker's name over the line, their title between the two when they have one, and lays the line out whole with its unwritten tail held in place unseen, so the line never rewraps as it is written. A line with no speaker is a narration, drawn centred on a black screen. The replies run down the right, each beside its mark (`DialogueChoiceIconPathMap`, traced from the wiki's copies of the game's files, `packages/genshin-interface/src/services/DialogueChoiceIconPathMap.ts`), with the one F would choose lit once one is. A screen reader hears the whole line once, not its characters one by one (`aria-live="polite"` on the band in `packages/genshin-interface/src/components/DialogueScreen/Index.vue`).

`DialogueTalk` in `genshin-world` runs a talk over the world (`packages/genshin-world/src/components/Dialogue/Talk/Index.vue`). The world screen mounts it while the talk screen is open (`packages/genshin-world/src/components/World/Session/Index.vue`), with the talk its resident began, the words of the quests and the standing talks, and the quest talks its opening line offers, and its end sets the world back. The talk screen hides the HUD and lets the pointer go for the replies, and holds nothing else ([screens](../screens/design.md)).

- **The player is filled into every word.** The line, each reply and the speaker's name and title pass through `fillLinePlaceholders`, the nickname being the game's own title for the Traveler, filled as the login fills it, and each word per gender the login's twin's (`LOGIN_TRAVELER_GENDER`; `packages/genshin-text/src/services/fillLinePlaceholders.ts`, `packages/genshin-world/src/components/Dialogue/Talk/Index.vue`). Both stand in until the world holds a player profile.
- **The line is written out** a character at a time, one each `TALK_REVEAL_MS_PER_CHARACTER`, over the filled line (`packages/genshin-world/src/services/dialogue/constants.ts`). A space or a line break takes no time of its own and shows with the character before it (`getTalkRevealedLength`, `packages/genshin-world/src/services/dialogue/getTalkRevealedLength.ts`), so the line is whole the moment its last character is written.
- **A click goes on, and so do F and Space.** These keys are read off the engine's own `InputActionBindingMap`, as its Interact and Jump, so they stay the game's default bindings (`packages/genshin-world/src/services/shared/checkIsActionKey.ts`, `packages/genshin-world/src/services/shared/getActionKeyCode.ts`). The wiki's Controls page gives those defaults on PC as Space for Jump and F for Pick Up/Interact (`{cache-root}/genshin-wiki/Page_Controls.json` wikitext lines 81–82 and 91–92). While replies are on offer, none is lit until the pointer passes over one or an arrow lights the first, F chooses the lit one, and the arrows move the light between them.
- **Auto is drawn and Skip is not.** `DialogueTalk` draws an Auto control at the screen's top left, a cream disc 40 across, centred 70 in and 47 down at 1920 across, a dark play mark in it and the label in white 15 past it, which reads `UI_TALK_DIALOG_AUTO_TALK_START` at rest and `UI_TALK_DIALOG_AUTO_TALK_STOP` while auto-play runs. `{data-root}/genshin-parity/captures/dialogue-auto-skip.mkv` shows that control alone on an ordinary world talk, at 42 seconds, and shows Auto with Skip beside it only on a hangout event's talk, at 18 to 27 seconds, where the video itself says a talk can be skipped only in a hangout event, re-reading what has been gone through. So Skip is not drawn: no ordinary talk has one, and the hangout events are not built. Its word, "UI_SKIP_BUTTON", is not read by the screen. The five references and the 12-second frame of `{data-root}/genshin-parity/captures/yt-uGtyP02Ie2Q-0-40.mp4` show neither, and why the control is missing from them is not known.
- **A reply's speaker is the Traveler**, named with the game's own title for them (`packages/genshin-world/src/components/Dialogue/Talk/Index.vue`, `GameTextKey.Traveler`), which is `UI_TEXT_QUEST_GUIDE_LABEL` (the `Traveler` member of `GameTextKey` in `packages/genshin-text/src/models/GameTextKey.ts`) and reads "Traveler" in English (the `UI_TEXT_QUEST_GUIDE_LABEL` key of `packages/genshin-text/src/generated/text/English.json`).

### Residents

A region's data lists its residents beside its landmarks. Each resident has the game's own id, a name by text id, their day and night spots (either one absent for a resident the game shows at one time only), their catalogue area, and the talk F begins with them (`packages/genshin-world/src/models/world/Resident.ts`). The [resident schedules](../resident-schedules/design.md) page places them at the hour. The [quests](../quests/design.md) page's navigation finds a resident by their id or by their talk's id, and a talk-to objective's beam rises over the first character its talk is begun on.

### Standing talks

A resident's standing talk is the talk the game begins when the player presses F on them with no quest in the way: their greeting, and what they say about themselves. `mapNpcStandingTalkIds` picks it from the talk table alone (`scripts/src/services/genshinText/mapNpcStandingTalkIds.ts`). It is a talk begun by the player (`TALK_BEGIN_MANUAL`), that belongs to no quest, loads with no activity, waits on no condition and has a first dialog, and where an NPC has several, the lowest-numbered one is theirs. `genshin:assets residents` gives each resident that talk where the talk table holds one.

`genshin:text standing-talks` publishes every resident's standing talk as one record, `standingTalks/residents`, and their words in every language under `standingTalkText` (`scripts/src/services/genshinText/buildStandingTalks.ts`). The companions' favour talks (`standingTalks/favours`) and their Serenitea Pot talks (`standingTalks/potCompanions`, each with the Friendship Level it opens at, the [companionship](../companionship/design.md) page) are published beside them, with their words in the same chunks. A dialog with no words in the English text map, which marks one that only plays an action, is skipped, and the talk goes on from the line before it to the line after it (`skipWordlessTalkLines`, `scripts/src/services/genshinText/skipWordlessTalkLines.ts`). A talk where that cannot be done is left out and counted: a reply with no words, a wordless line that branches, or a talk with no words at all. Its resident then holds no talk the world can begin.

The world reads both records as the session starts (`useWorldTalks`, `packages/genshin-world/src/composables/world/session/useWorldTalks.ts`; `packages/genshin-world/src/services/resident/readStandingTalks.ts`). It holds the talks of the quests in progress, the talks offering each quest not yet started, and the standing talks in one map by id, the quest's winning an id both share, and one text map of their words.

```mermaid
flowchart TD
  F["F on a resident"] --> HELD{"The world holds their talk?"}
  HELD -->|"yes"| STANDING["Their talk runs"]
  HELD -->|"no"| OPEN{"A quest talk is open to them?"}
  OPEN -->|"yes"| QUEST["The first open quest talk runs"]
  OPEN -->|"no"| NONE["No prompt: the resident is not listed"]
  STANDING --> OFFER{"A standing talk, and quest talks open to them?"}
  OFFER -->|"yes"| REPLIES["The opening line offers each quest talk, then the talk's own replies, then a duel"]
  OFFER -->|"no"| RUN["The talk runs on"]
  REPLIES -->|"a quest's reply chosen"| QUEST
  QUEST --> END["Its end advances the quest, or starts the one it offers"]
```

**The opening line offers the quest talks open to the resident.** `getTalkOffers` (`packages/genshin-world/src/services/dialogue/getTalkOffers.ts`) finds them: each talk offering a quest not yet started, and each talk-to objective of the step a quest in progress is on, not yet met, whose talk is begun on one of the characters the standing talk is begun on. Each is a reply with its quest's mark, a quest's or a story quest's, named by the quest's title. They are offered ahead of the talk's own replies and the card game's duel. Choosing one leaves the standing talk for the quest's, and its end advances the quest as any talk does, or starts the quest it offers ([quests](../quests/design.md)). A quest's own talk offers none. A resident whose standing talk the world does not hold begins the first quest talk open to them instead, and one with neither is not listed.

While the opening line offers a quest talk or a duel, a click, F or Space waits there only for the talk's own replies, so a standing talk whose opening line has none goes on past the offers to its next line.

- **A black screen's narration sits at the screen's middle, with no speaker or title.** A line whose dialog names no speaker (`TALK_ROLE_BLACK_SCREEN` and its forms) is drawn at the middle, a best estimate no published frame has shown yet.
- **A quest reply's mark is its gold ring with the exclamation mark inside, and a story quest's its outer diamond with the inner one.** Both are traced from the wiki's copy of the game's file, split from its darker ground, and drawn in the reply's colour (`{data-root}/genshin-parity/Icon_Dialogue_Quest-trace-0-0.svg`, `{data-root}/genshin-parity/Icon_Dialogue_Story_Quest-trace-0-0.svg`).
- **A resident's quest-title reply opens a quest talk ahead of their own replies.** Each quest talk is offered on the standing talk's opening line, named by its quest's title, a best estimate no published source shows.
- **The PC client writes at the PlayStation's rate.** `TALK_REVEAL_MS_PER_CHARACTER` is set from a public PlayStation recording writing a character every 1.8 frames at 60 frames a second, a space taking no time.

## Parity

Registered, not yet within the bar. Five references are cut from the English PC client's dialogue in `{data-root}/genshin-parity/captures/yt-nWBqOXWZuFg.mp4` (1280 by 720) and shot as `DialogueTalk`, which takes a `startProgress` naming the line the talk is held on, so each state is the reference's own props rather than the reveal's clock. Sara's line with the Traveler's two replies is scored three ways, the speaker, the line and the replies, at 19 seconds. Sara's line with no replies is at 23 seconds, and Paimon's line at 29 seconds.

The five are judged over their clean plate, the reference frame with the dialogue's own pieces filled from their surroundings (`isBackdrop`, see Parity above): the three line states' plates are each line's text box and the replies' are the two pill footprints, so the world between the glyphs and beside a pill is the frame's own and the overlay is scored against what the game shows there. A plate that fills the whole scored region from its border smears the scene's texture behind the text and darkens a pill's edge twice, which read as 10.61% and 13.39% before the plates were cut to the pieces.

| Reference                  | Softened shot |
| :------------------------- | :------------ |
| `dialogue-choices-line`    | 8.70%         |
| `dialogue-choices-replies` | 13.02%        |
| `dialogue-choices-speaker` | 6.37%         |
| `dialogue-line`            | 8.52%         |
| `dialogue-paimon-line`     | 8.56%         |

The column is each reference's row in the parity snapshot (`scripts/src/services/genshinParity/shared/ParityReferenceMap.snapshot.md`).

None is yet within the compare's bar of 1% mean difference. What moved each figure:

- **Position.** The line's first ascender lands on the reference's row, 591 of 720 for Sara's lines. The speaker's role line, `Waitress, Good Hunter`, sits between the name and the line and is drawn from the talk line's `speakerRoleTextId`. Paimon's line has no role, so its line sits a role's height higher, as the frame shows: scored at the role's place it was 21.93%, and at the frame's place 9.73%. The margin under the name is 15 units (`packages/genshin-interface/src/components/DialogueScreen/Index.vue`), so the line sits 30 units under the name with a role and 15 without.
- **The role's gold rule and curls.** The role sits on a gold rule 1263 units wide through its middle, 3 units thick at `rgb(255 199 0 / 0.28)`, with a gold curl either side of the words. The curl is its own shape, not the silver divider's diamond, so it is `ROLE_FLOURISH_PATH` (`packages/genshin-interface/src/services/constants.ts`), traced from the recording's left curl and mirrored for the right. Every dialogue id's scored region stops above the role row, so `compare` does not see the rule or the curls: they are checked by measuring the shot's rule and curls against the reference's rows.
- **Size and letter spacing.** The line is 26 units with 2.35 units of letter spacing (`packages/genshin-interface/src/components/DialogueScreen/Index.vue`), where it was 32 units. Its x-height and ascender then match the recording's, and its width matches within four pixels.
- **Softness.** The recording is soft and the game's face is not Signika, so a glyph a pixel off its place scores twice. The component is drawn crisp, and the comparison blurs our shot by the recording's own measured blur (`{data-root}/genshin-parity/captures/yt-nWBqOXWZuFg.mp4`, sigma 0.641, see the toolbox's Softness). A component blurred to the recording scores better, but that blur is the video's and not the game's, so it is not shipped. The Signika substitute is the [interface library](../interface-library/design.md)'s.
- **Colour.** The line stays white, the recording's peak. A paler white scored lower only by making up for the blur, so it was refused.
- **Band.** The band's gradient stays removed. Restored at 0.3 and 0.5, it scored worse on the three line states and on Paimon's line, and better only on the speaker.
- **Replies.** The pill's rest tone is the dialogue's own slate, `DIALOGUE_REPLY_REST` (`packages/genshin-interface/src/services/constants.ts`), set on the pill in `packages/genshin-interface/src/components/DialogueScreen/Choices/Index.vue`: the reference's pill is a neutral slate, which a black overlay does not give over the warm world beneath it, and the slate at 0.65 and 0.8 of alpha scored worse than 0.72. Each pill is as wide as its words, 48 units high and 15 apart, hung from 1275 units in from the left at 695 down, its words set 1.2 units wider than the reply kind's. The reply kind's own rest, `GAME_REPLY_REST`, stays for the Wish and Talents screens.
- **Rows.** Measured off the five frames at 1280 by 720 by their ink rows: Sara's one line runs from 591 to 607 and Paimon's from 580 to 597, the two lines of `dialogue-line` start at 591 and 613 (33 units apart at 1920, against the line's 32), and the name's gold runs from 549 to 563 and the role's from 572 to 581. Each lands within about two units of the component's place, so the rows stay as the component places them.

The reveal is timed off three lines of `{data-root}/genshin-parity/captures/yt-9I7XyJ2Z5RI-dialogue-npc-60.mp4` (Notes).

## Key files

| File                                                                         | Role                                                                                              |
| :--------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------ |
| `packages/genshin-world/src/models/dialogue/Talk.ts`                         | A talk: its lines and where it starts, with its schema                                            |
| `packages/genshin-world/src/models/dialogue/TalkLine.ts`                     | A line: spoken, with its speaker and voice, or one of the replies                                 |
| `packages/genshin-world/src/services/dialogue/advanceTalk.ts`                | A click, F or Space: written out whole, on to the next, or the end                                |
| `packages/genshin-world/src/services/dialogue/chooseTalkLine.ts`             | A reply chosen, and the branch it leads down                                                      |
| `packages/genshin-world/src/services/dialogue/constants.test.ts`             | The hand-written sample talk every runner suite walks                                             |
| `packages/genshin-world/src/services/dialogue/constants.ts`                  | The measured reveal, and the auto-play hold the Auto control runs                                 |
| `packages/genshin-world/src/services/dialogue/getTalkRevealedLength.ts`      | How much of a line is written out, a space taking no time                                         |
| `packages/genshin-world/src/components/Dialogue/Talk/Index.vue`              | A talk run over the world: the player filled in, the reveal, the keys                             |
| `packages/genshin-world/src/components/World/Session/Index.vue`              | Mounts the talk over the world while its screen is open                                           |
| `packages/genshin-interface/src/components/DialogueScreen/Index.vue`         | The speaker's name and title, and the line or a narration, with the replies handed to the choices |
| `packages/genshin-interface/src/components/DialogueScreen/Choices/Index.vue` | The replies down the right, each beside its mark, the one F would choose lit                      |
| `packages/genshin-interface/src/models/DialogueChoiceIcon.ts`                | The marks a reply is drawn beside                                                                 |
| `packages/genshin-interface/src/services/DialogueChoiceIconPathMap.ts`       | Each mark's traced path                                                                           |
| `scripts/src/services/genshinText/readTalk.ts`                               | A talk read from the dialog table: replies, speakers, titles, narration                           |
| `packages/genshin-world/src/models/world/Resident.ts`                        | A resident placed in a region's data, and the talk F begins with them                             |
| `scripts/src/services/genshinText/mapNpcStandingTalkIds.ts`                  | Each NPC's standing talk, picked from the talk table                                              |
| `scripts/src/services/genshinText/skipWordlessTalkLines.ts`                  | A talk with its wordless lines skipped, or none where that cannot be done                         |
| `scripts/src/services/genshinText/buildStandingTalks.ts`                     | `genshin:text standing-talks`: the standing, favour and Serenitea Pot talks, and their words      |
| `packages/genshin-world/src/services/resident/readStandingTalks.ts`          | The standing talks read from the hosted game data                                                 |
| `packages/genshin-world/src/composables/world/session/useWorldTalks.ts`      | The talks held by id, their words, a resident's prompt and the offers                             |
| `packages/genshin-world/src/services/dialogue/getTalkOffers.ts`              | The quest talks open to a talk's characters, each with its quest's mark                           |

## Notes

- **The reveal is timed word by word.** Three of Xinyan's lines in a public recording at 60 frames a second each write a character every 1.79 to 1.81 frames, the rate `TALK_REVEAL_MS_PER_CHARACTER` holds. The time each word's first character appears fits a line through the characters it follows three times as closely when the spaces are left uncounted, so a space takes no time. Each character appears whole in one frame, with no fade of its own; the line's first word comes in under the band's own fade. The recording is the PlayStation client's, its prompts on the square and cross buttons, and the PC's rate is taken to be the same, provisionally. The 720 high recording the screen is placed by shows its lines whole in their first frame, so the reveal could not be read there.
- **The screen's place and colour are read off one frame.** The speaker's name is gold `#ffc700` (`packages/genshin-interface/src/components/DialogueScreen/Index.vue`), the brightest saturated pixel of its letters. The replies are dark pills, sized and placed by the `.choices` rule in `packages/genshin-interface/src/components/DialogueScreen/Choices/Index.vue`'s `<style scoped>` block. The screen is drawn over the clean plate of its frame (Parity above), so the score covers the band's text and the pills over the game's own scene, and the band has no gradient, since the game's scene under its line is not darkened.
- **A title is the manual text map's, not the dialog's.** The dialog table's own "talkTitleTextMapHash" resolves to no text in `{data-root}/genshin-parity/text/TextMap/TextMapEN.json` for most of its 203,908 entries, eleven resolving there (1730881339 reads "Donna"), though nine of its first 50,000 resolve in `{data-root}/genshin-dump-backup-6.6/TextMap/TextMap_MediumEN.json`, while the manual text map's "NPC_TITLE_1419" and "NPC_TITLE_15241" both read "Waitress, Good Hunter", the title over Sara's line in the recording (`{data-root}/genshin-parity/text/ExcelBinOutput/ManualTextMapConfigData.json`, "NPC_TITLE_1419" and "NPC_TITLE_15241"; `{data-root}/genshin-parity/text/TextMap/TextMap_MediumEN.json` line 185460; `{data-root}/genshin-parity/text/TextMap/TextMapEN.json` line 122209). So a speaker's title is looked up by their character id there, and a character with no such key, Paimon among them, has none.
- **Only a character's line names its speaker.** The dialog table also holds lines a gadget or the Traveler's twin speaks ("TALK_ROLE_GADGET", "TALK_ROLE_MATE_AVATAR", `{data-root}/genshin-parity/text/ExcelBinOutput/DialogExcelConfigData.json`), whose role ids the character table does not hold either, so the reader would give such a line no speaker and the screen would draw it as a narration. None of the carried quests' talks holds one, so it waits until a carried quest's talk does.
- **The Confirm prompt is not drawn.** The frame shows a controller's X mark and the word Confirm bottom right. The keyboard client's key for it is the reader's call.
- **The selected reply's look is not settled.** Both replies in the frame are the same dark pill, and the first is marked by a controller's X prompt, which the keyboard client does not show. So the replies start unlit on every line, as the frame shows them, and the screen lights a reply white only once the pointer or an arrow selects it, a look no frame shows.
- **No voice plays.** A line carries the id of its voice-over, but nothing of the game's audio ships, so the voice-over is never played.
- **A standing talk is the talk table's alone.** The talk table names the characters each talk is begun on, so a resident's standing talk needs only their NPC id (`scripts/src/services/genshinText/mapNpcStandingTalkIds.ts`). The scene's groups decide only whether an NPC is placed at all, which [resident schedules](../resident-schedules/design.md) reads from their birth records, and no standing talk waits on one of their conditions.
- **The offer's words and place have no source yet.** No published source shows the words of a reply that begins a quest's talk, or where it sits among a resident's own replies, and no roadmap item tracks either yet.
- **Many residents hold no talk the world can begin.** The community dump has no words for many dialogs in any language, so a talk made only of those is left out of the record and its resident gets no prompt. Each run of `genshin:text standing-talks` reports how many it left out (`scripts/src/services/genshinText/buildStandingTalks.ts`), and the words come with the install's own text, as the [quests proposal](../../../changes/genshin-quests/design.md) decides.
- **The plain reply's speech bubble is traced as its outer contour alone, so its body is solid and its three dots are holes** (`packages/genshin-interface/src/services/DialogueChoiceIconPathMap.ts`).

## Sources

- [Template:DIcon](https://genshin-impact.fandom.com/wiki/Template:DIcon), Genshin Impact Wiki: the marks the game draws beside a dialogue choice, a plain reply or chat, a quest and a story quest among them.
- [Controls](https://genshin-impact.fandom.com/wiki/Controls), Genshin Impact Wiki: F as Pick Up/Interact and Space as Jump, the keys a talk goes on with.
- [Genshin Impact dialogue choices](https://www.youtube.com/watch?v=nWBqOXWZuFg), an English-language public recording of the dialogue choices at 720 high, with controller prompts: the reply frame the screen is placed by. Its lines show whole in their first frame, so the reveal is not read off it.
- [Fischl island every NPC dialogue](https://www.youtube.com/watch?v=9I7XyJ2Z5RI), Nierly Good: a public recording of the English PlayStation client's talks at 1080 high and 60 frames a second, each line written out a character at a time, the reveal's rate read off it.
- [NPC](https://genshin-impact.fandom.com/wiki/NPC), Genshin Impact Wiki: the world's characters, those met in the open world and those met only in quests.
- [AnimeGameData](https://github.com/DimbreathBot/AnimeGameData), the community's per-patch dump: the talk table's talks, each with the characters it is begun on and what it waits on, the dialog table's lines, each naming the ones that follow it and its speaker's role, with the Traveler's lines offered as choices and a black screen's naming no speaker, and the manual text map's character titles.
- `{data-root}/genshin-parity/captures/yt-uGtyP02Ie2Q-0-40.mp4` — talking to a resident through a line with replies to choose. Found: https://www.youtube.com/watch?v=uGtyP02Ie2Q at 0–40 s.
- `{data-root}/genshin-parity/captures/yt-9I7XyJ2Z5RI-dialogue-npc-60.mp4` — three lines of one talk at 60 frames a second, each from its first frame to the last, the scene held still: the line written out a character at a time, or shown whole if the game does not write it. Found: https://www.youtube.com/watch?v=9I7XyJ2Z5RI at 0–30 s, the PlayStation client.

## Reference

- `{data-root}/genshin-parity/captures/dialogue-auto-skip.mkv` — a talk with auto-play switched on through three lines, then Skip pressed, with the Auto and Skip buttons in view, their look and their keys shown. Found, in part: the capture is https://www.youtube.com/watch?v=uGtyP02Ie2Q read past its first 40 seconds, and its 18 to 27 second span shows both buttons on a hangout event's talk and its 39 to 45 second span the Auto control alone on a world talk. Still sought: the controls lit by a hover or a press, auto-play running with its label turned, a line with no voice-over held whole under auto-play until the next begins, for its hold, and any Skip pressed. Searched on YouTube: PM26QZHjraQ's lines under auto-play are Katheryne's voiced ones, y53hoUs8MK0's are clicked through, each made whole and gone within a fifth of a second, and 7WzdUObSfII shows the mobile setting for talk bubbles.

## Open

The reveal's rate is open in [the spec](spec.md).

- [ ] **The bare-render figures for the five dialogue ids** — no source yet: the Parity table carries no bare column, its softened column is the snapshot's rows from `dialogue-choices-line` through `dialogue-paimon-line` (`scripts/src/services/genshinParity/shared/ParityReferenceMap.snapshot.md`), and no run of the bare-render shots is committed; `pnpm -C scripts genshin:parity compare` on each of the five ids, scored against its bare render, is what would supply them.
- [ ] **The Parity trials for the line's place, the band's gradient and the pill's nudge** — no source yet: no committed run of these trials sits beside the snapshot.
- [ ] **The recording's blur is sigma 0.641** — no source yet: the softness measure of `{data-root}/genshin-parity/captures/yt-nWBqOXWZuFg.mp4` is not committed; the frames at about 0 to 134 s show a dialogue with Sara, but a softness measure is not read by eye.
- [ ] **A talk's dialogs are the hundred numbered after its id** — contradicted by `{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/TalkExcelConfigData_0.json` line 4640: talk 34781's first dialog is 3477101, outside its hundred; 1,773 of the 22,426 talks whose first dialog resolves start outside it, across it and `{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/TalkExcelConfigData_1.json`.
- [ ] **The dialog table's talk title hash resolves to no text** — contradicted by `{data-root}/genshin-dump-backup-6.6/TextMap/TextMap_MediumEN.json` line 161624: "Donna" is under hash 1307310371, and nine of the table's first 50,000 title hashes resolve in it (19 of all 203,908).
- [ ] **No carried quest's talk holds a gadget or mate-avatar line** — no source yet: 702 dialogs in `{data-root}/genshin-parity/text/ExcelBinOutput/DialogExcelConfigData.json` hold a gadget or mate-avatar role, and the carried quests' talk ids are not matched to them in this pass; a read of the carried quests' talks by `scripts/src/services/genshinText/readTalk.ts`, joined to those 702 ids, must count none.
- [ ] **The reply marks are named as the wiki's transcripts name the game's marks** — no source yet: the wiki's mark template builds each file name as "Icon Dialogue" and the transcript's own word (`{cache-root}/genshin-wiki/Page_Template:DIcon.json` wikitext lines 45 and 52), and no cached transcript gives the word the story-quest mark carries, so the `StoryQuest` member of `DialogueChoiceIcon` in `packages/genshin-interface/src/models/DialogueChoiceIcon.ts` is the repository's own spelling; a transcript page that uses the mark would settle it.
- [ ] **The margin under the name is 15 units, so the line sits 30 units under the name with a role and 15 without** — no source yet: the dialogue recording named in Sources (`nWBqOXWZuFg`), not yet measured for the margin with a role or without one.
- [ ] **The line is 26 units with 2.35 units of letter spacing, and its x-height, ascender and width match the recording's** — no source yet: the dialogue recording named in Sources (`nWBqOXWZuFg`), not yet measured for the line's size and spacing.
- [ ] **The speaker's name is gold `#ffc700`, and the replies are dark pills sized and placed by the `.choices` rule** — no source yet: the dialogue recording named in Sources (`nWBqOXWZuFg`), not yet measured for the name's colour and the reply pills.
- [ ] **The Auto control's states and the hold it drives** — the control's rest look and place are read from `{data-root}/genshin-parity/captures/dialogue-auto-skip.mkv` at 24 seconds, and the Auto word turns to `UI_TALK_DIALOG_AUTO_TALK_STOP` while auto-play runs. No source shows it lit, pressed or running, so the mark and the hold, `TALK_AUTO_PLAY_HOLD_MS`, are provisional, and none of the talk's five reference frames shows the control, so the parity compare does not cover it. Skip waits on the hangout events, whose talk alone draws it.
