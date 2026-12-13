LYRA V5.3 – visual and interaction correction build

Upload the contents of this folder (index.html, sw.js, manifest.webmanifest and assets/) to the DropHTML site root. Keep a backup of the currently deployed site first.

Implemented in this build:
- Restored the “English Journey with Lyra” cover using the approved warm fantasy layout, gold storybook typography and the new red-haired Lyra with animal companions.
- Welcome and category overview use a changing Lyra-with-animal character scene and parchment speech bubble.
- Each category card has a matching Lyra-and-animal action scene.
- Each exercise shows one Lyra-and-animal scene only; Lyra’s prompt appears in a parchment speech bubble beside her.
- Writing has a “Correct” button and no Solution button. The text is saved locally; automatic AI correction is not connected yet and is not falsely presented as working.
- Speaking selects a clearly identifiable female English system voice only. If none is exposed by iOS Safari, it explains how to enable one and does not fall back to a male voice. Actual voice availability is controlled by iOS.
- Grammar multiple-choice answers use explicit button event listeners, keyboard submission is supported for typed answers, and answer feedback is shown.
- Service worker cache version updated for the new assets.

Still to verify on the actual iPhone/DropHTML deployment:
- The selected female voice depends on which English voices are installed and exposed by iOS Safari.
- Writing AI correction and AI conversation are not connected in this build.
- External Google Fonts require internet access; fallback fonts are included.


LYRA V5.4 – category selector and praise animation
- Category overview redesigned as six separate illustrated gold cards in a solid deep-wine fantasy setting, based on the user's red-framed reference crop.
- Removed the large welcome portrait from the category overview; the six cards are the only category choices.
- Every successful flashcard answer, matched vocabulary pair, correct grammar answer and submitted speaking response triggers a short Lyra-and-animal celebration with a parchment speech bubble.
- Celebration artwork follows the active exercise category.
- Service worker cache name bumped to v5.4 so the browser requests the updated files.


LYRA V5.5 – vocabulary, speaking and consistent exercise layout
- Added a direct “My flashcards” button inside Vocabulary flashcards and Matching, plus an Add shortcut. The word bank can be opened and returned from without losing the current exercise.
- Speaking now plays the question first without showing it in writing. “Speak again” replays the question; “Show text” reveals it only when requested. Speech pitch is raised and a female English system voice is selected when iOS exposes one.
- Removed the heavy outer exercise frame and white inner card so the parchment-style Lyra prompt and exercise content share one visual surface.
- Added a secure Gemini integration path for Writing correction and Speaking feedback. See AI-SETUP.txt and lyra-ai-worker.js. The AI is NOT live until you deploy the Worker, add the Gemini key as a server-side Secret, configure the allowed website origin, and save the Worker URL in Lyra Settings.
