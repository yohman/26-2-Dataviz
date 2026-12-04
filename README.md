# 2026–2 Data Visualization

Editable bilingual content lives in `content/weeks/*.md`. Serve the local clone
on port 8767. GitHub Pages hosts the frontend.

## Week 8 slide editor

Run `python3 scripts/lecture_editor_server.py` in the local checkout and open
[the local editor](http://127.0.0.1:8768/lecture-edit.html), or use **Edit slides**
from the local Week 8 lecture. Drag thumbnails to reorder or use the arrow
buttons. The plus adds a slide after the selection. The Content panel edits
slide titles, text, and images; JP/EN sets the language for the on-slide text.
Drop an image file on the preview, paste an image from the clipboard, or use
**Add image**. Accepted formats: PNG, JPEG, WebP and GIF (10 MB per image).
Choose Text, Text + image, or Full image, or keep a slide’s original layout.
In original layouts with editable steps or an image, those fields stay available.
The Notes tab edits the bilingual presenter notes. **Save deck** updates
`content/slides/week08.json` and writes new image files into
`assets/images/lecture/editor-imports/`. Refresh the lecture to see the saved version.
Keep the editor server running while editing.
Publishing still requires a separate commit and push. The public site has no
editing controls or write endpoint.

## Cloudflare backend

Worker: `https://dataviz-gallery-likes.ykawano.workers.dev`
Source: `cloudflare/gallery-likes/`.

- D1 `dataviz-course` (`COURSE_DB`): homework, private revision history, original Google response archives, week deadlines, and chunked screenshot images.
- Existing D1 `dataviz-gallery-likes` (`DB`): hearts, comments, and in-class group work. It remains authoritative, so votes posted during migration are not lost.
- Existing `week-imageIndex` work IDs and `dataviz-heart-browser` identities stay unchanged.
- `GET /gallery` is public, cursor-paginated JSON (250 works per page). No JSONP or 1,000-record application cap.
- `GET /gallery-image?key=…` serves immutable screenshot images directly from D1. Monitor D1 storage and move images to R2 when enabled.
- `/homework?week=N` supplies deadlines and accepts submissions from `homework-submit.html`. One screenshot required, two allowed. Shared notebook/project URL is optional.
- Student IDs are hashed in the current-work table. Original response archives and private revision details have no public API route.
- Resubmissions preserve the work ID and its hearts/comments. Same-browser ownership or a saved revision code is required. This is not university SSO.
- Server-side deadlines match the agenda: 23:59 JST the night before the next class. Update `week_schedule` if course dates change.

Google Apps Script and Google Forms are no longer used by the running site.
`google-apps-script/` remains only as a historical source/rollback record.
The original Sheet and Drive files remain untouched.

## Deployment and backup

Run `node --test tests/*.cjs tests/*.mjs`.
Deploy with `wrangler deploy --config cloudflare/gallery-likes/wrangler.jsonc`.
Do not swap the D1 bindings: current hearts/comments remain in `DB`.

`node scripts/sync-gallery.mjs` refreshes the sanitized public JSON and embedded
failure fallback from Cloudflare. The Pages workflow runs it on pushes and every
30 minutes. Browsers also fetch the current Cloudflare feed independently.

`scripts/migrate-course-d1.mjs` is a one-time tool, not a runtime dependency. It
reads private exports from `/tmp/`, verifies original rows against public IDs,
and creates a private SQL import outside the repo. Never commit private exports,
migration SQL, database backups, or credentials.
## Week 10 midterm desk (instructor only)

On the teaching Mac, open `scripts/Start-Midterm.command` in Finder or run
`node scripts/midterm/server.mjs` from this checkout (Node 22.13+).
Keep the terminal running. The grading desk is at http://127.0.0.1:8788/
and the bilingual group roster and presentation order is at http://127.0.0.1:8788/order.
Project http://127.0.0.1:8788/order?project=1 to keep the grading link off-screen.
The desk has no public server and does not accept requests from other devices.

During the 10:50–11:00 prep, open the roster and click **Randomize groups**.
**Shuffle again** animates the group rows before revealing a fresh draw. The latest draw
is saved and shared with the grading desk.
At 11:00, click **Start**, then **Next group** on the projector or advance from the grading desk.
Click a group name to show its work from Weeks 9 and 10 and any submitted slide links.
Each work is labeled with its original submission week. The active group's
links also appear next to the progress controls. Work opens in a new tab so the order stays put.
Pause after group eight (11:32–11:42).
If an order was drawn in rehearsal, **Lineup options → Draw again** makes a
fresh draw without changing any scorecards. **Show prep** keeps the current order.
The grading desk autosaves scores, comments, and manually attached links and
can export them as CSV. Its database lives in
`~/Library/Application Support/Seeing Data/midterm-2026.sqlite`, outside this repository.
Presentation materials come from the public Week 9 and 10 galleries. Use **Refresh links**
after the submission deadline; match a submission manually or paste a link if needed.
