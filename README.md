# TaskForce v1.32

Your home, sorted. A shared household app for Shaun and Lyndsey: to-dos and reminders (replacing the Household Chores list in Microsoft To Do), projects and hobbies, a family calendar, and trips with packing lists that Emma and Alex can tick off on their own phones.

Five tabs: **Home · To Do · Projects · Trips · Calendar**

- **To Do**: repeating to-dos on a fixed schedule (cleaning, sheets) or from when they were last done (charging, worming, car cleans). **Items** that wear out (filters, wiper blades) track when they were fitted, with **Still good** to push a replacement back. Everything Microsoft To Do does: steps, My Day, star, due dates, repeats, assign, notes, photo, who added it. Plus a home score, overdue catch-up without piles of copies, per-item reminder repeats and full history.
- **Projects**: house jobs and hobbies (e.g. video editing). Estimates in hours/days/weeks, tasks with due dates, work sessions on the calendar, materials and costs, "get ready" reminders, time log with estimate vs actual. Hobby projects can be ongoing, and any project can be "Just me".
- **Trips**: every Holiday or Day Trip event becomes a trip with a countdown, ideas board (👍 from each of you), budget and notes. **Goals** for dream trips with a "Worth it?" score, savings progress and **Make it a trip**. **Packing** lists per person (Shaun & Lyndsey, Brooke, Emma, Alex) plus a shared **Camping gear** list with on-grid / off-grid items, a **Day trips & picnics** gear list, and any gear lists you add with **+ New list**.
- **Calendar**: month and agenda views of to-dos, events, project sessions and trips. Events can repeat, remind you, be private, or mark someone as away (which pauses their to-do reminders).
- **Backups**: automatic to Dropbox, or to a file.

The app is a web app hosted on GitHub Pages. Data lives in Firebase (free plan) and syncs live between both phones. Push reminders come from a small job that GitHub runs every hour for free.

Until `firebase-config.js` is filled in, the app runs in **demo mode** with your starter list on that phone only, so you can try it straight away.

---

## Setup (all from your phone)

Allow about 30 minutes. Use Chrome on your phone for each step.

### 1. Put the files on GitHub
1. Create a new **public** repository called `taskforce`.
2. On a PC: unzip, then drag **everything inside** the unzipped folder (including the `icons`, `reminders` and `.github` folders) onto the repo's **Add file > Upload files** page, and commit. Dragging from a PC keeps the folders.
3. **Settings > Pages**: Source = *Deploy from a branch*, Branch = `main`, folder `/ (root)`, Save.
   Your app will be at **https://sskehan.github.io/taskforce/**. Open it now: it starts in demo mode.

### 2. Create the Firebase project
1. Go to **console.firebase.google.com** > **Add project** > name it `TaskForce` > turn Google Analytics off > Create.
2. On the project home page tap the **web icon `</>`**, nickname `TaskForce`, don't tick Hosting, **Register app**.
   Copy the values shown (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`) into `firebase-config.js` on GitHub (open the file, tap the pencil, paste, commit).

### 3. Sign-ins
1. **Build > Authentication > Get started > Email/Password** > Enable > Save.
2. **Users** tab > **Add user**: your email and a password. Then the same for Lyndsey.
3. Copy the **User UID** from each row into `firebase-config.js` (the `people` list). Keep email addresses out of the files; this repo is public.
4. **Authentication > Settings > Authorised domains > Add domain**: `sskehan.github.io`.

### 4. Database
1. **Build > Firestore Database > Create database**. Location: **australia-southeast1 (Sydney)**. Start in **production mode**.
2. **Rules** tab: paste in your private copy of the rules, then **Publish**. The rules aren't kept in this repo because they hold sign-in details.

### 5. Push reminders
1. **Project settings (cog) > Cloud Messaging > Web Push certificates > Generate key pair**. Copy the key into `vapidKey` in `firebase-config.js`.
2. **Project settings > Service accounts > Generate new private key** > Generate. A `.json` file downloads.
   Open it (e.g. in Files, open with a text viewer) and copy **all** of its text.
3. On GitHub: repo **Settings > Secrets and variables > Actions > New repository secret**.
   Name: `FIREBASE_SERVICE_ACCOUNT`. Secret: paste the text. Add secret.
   Then delete the downloaded `.json` file from your phone; it's a key to your database.

### 6. Install and load your jobs
1. Open **https://sskehan.github.io/taskforce/** in Chrome > menu > **Add to Home screen / Install**.
   (If Chrome says it's already installed and won't open it, use Samsung Internet like you did for Our Tax.)
2. Sign in. Tap the **S/L avatars** (top right) > **Load my starter list (22 jobs)**. Only do this on one phone.
3. Still in Settings, **Push reminders > Turn on** and allow notifications. Lyndsey does this on her phone too.
4. Test it: GitHub app or site > **Actions > TaskForce reminders > Run workflow**, tick *Send a test notification*, Run. Both phones should buzz within a minute or two.

---

### 7. Emma and Alex (packing lists only)
1. **Authentication > Users > Add user** for each of them, with a password. Copy their **User UIDs** into the `KIDS` list in `store.js`.
2. Make sure your current rules are published (step 4). They let them see and tick only their own packing lists and the shared trip details, nothing else.
3. Check it in **Firestore > Rules > Rules Playground**: a **get** of `jobs/test` as Emma should be **denied**, as you **allowed**.
4. On a trip, **+ Add packing lists** and tick Emma and/or Alex. On their phones they open the app address, sign in and add it to the home screen.

### 8. Dropbox backup (optional)
1. In the Dropbox App Console the TaskForce app needs **files.content.write**, **files.content.read** and **account_info.read** ticked on the Permissions tab.
2. In the app: **Settings > Dropbox backup > Connect**, tap **Allow** in Dropbox, copy the code it shows, paste it back in TaskForce and tap **Finish**.
3. From then on it backs up a minute after changes, keeping the latest copy plus 30 daily copies in **Apps > TaskForce**.

## How reminders work
- Every hour (at about 7 past) GitHub runs `reminders/send.mjs`. It checks each job's reminder settings and sends a push to whoever the job is assigned to (**Either** = both of you).
- Reminders go out at the job's reminder time (default 6pm), or soon after. If a job isn't done, it reminds again on the schedule you chose (daily, every 2 days, and so on).
- If more than three jobs need someone at once, they get one summary notification instead of a flood.
- Notification buttons: **Done / Replaced** opens the app and ticks it off (with Undo). **Still good** opens the extend sheet.
- Calendar events can remind you (at the start, 1 hour, 1 day or 1 week before). Project tasks with a due date and "get ready" items remind on the day.
- While someone is marked **away** on the calendar, their to-do reminders pause.
- GitHub pauses hourly jobs in repos that have had no changes for 60 days. The *Keep reminders switched on* job makes a tiny monthly commit so that never happens.

### If reminders stop on one phone
Chrome keeps **one** notification setting for the whole of `sskehan.github.io`, shared by every app we host there. When any of those installed apps opens, Chrome copies *that app's* Android notification setting over it. If it isn't allowed, TaskForce's link is cancelled.
- On the phone: Android **Settings > Apps**, open each of our home-made apps (My Garage, MyMint, Bills and so on) > **Notifications** > **Allow**. Do the same for any new one.
- Then open TaskForce and wait 10 seconds. **Settings** shows when the link was last checked.

## Backups
- **Dropbox** (step 8) backs up automatically; **Restore…** brings back the latest or any of the last 30 days.
- Settings > **Back up to a file** saves everything (to-dos, history, projects, events, trips, goals, packing lists, settings) as a `.json` file. **Restore from a backup file** brings it back.

## Updating
Each update comes as a zip of only the changed files. Extract it, upload the files to GitHub (keeping folders such as `reminders/`), wait about 2 minutes, then fully close and reopen the app. **Settings** shows the version.

| Version | What changed |
|---|---|
| 1.0 | First release |
| 1.01 | More reliable install |
| 1.02 | Logo on Home |
| 1.03 | Due date updates when the repeat changes |
| 1.04 | Projects and Calendar, 4 tabs |
| 1.05 | Hobbies, ongoing projects, full tasks, "Just me" |
| 1.06 | Jobs renamed **To Do** |
| 1.07 | + buttons no longer cover cards; edit categories and hobbies |
| 1.08–1.09 | Dropbox backup (copy-and-paste sign-in) |
| 1.10 | Bottom bar docked and centred |
| 1.11 | **Trips** tab: trip pages, ideas board, Next trip on Home |
| 1.12 | Goals with "Worth it?" score and Make it a trip |
| 1.13 | Packing lists per person |
| 1.14 | Emma and Alex sign in to their own packing lists (new database rules) |
| 1.15 | Camping gear list, on-grid / off-grid |
| 1.16 | Packing list picker fixed; typing kept when the screen refreshes |
| 1.17 | Edit packing items and groups (pencil), own groups, tidier add-item row and Trips switch |
| 1.18 | No sideways scrolling with large text (Calendar header) |
| 1.19 | Packing tags (Overseas only, Warm, Cold), "Not needed this trip", coloured + buttons |
| 1.20 | One-off to-dos (or type 0 in Repeat every); done ones move to Completed |
| 1.21 | Tidier "remind again … at" row on the to-do form |
| 1.22 | Longer steps (500 characters), tasks, ideas and items; tap a step to edit it |
| 1.23 | Trips: flights with boarding passes, required travel insurance with certificate of currency, passports with the 6-month check and a linked "Renew passport" to-do |
| 1.24 | Trip itinerary stage 1: tabs (Overview · Days · Bookings · Ideas · Pack); bookings for flights, car hire, stays, tickets, cruises, restaurants and transfers with cost in any currency plus ≈ AUD, status and attachments; baggage allowance per flight; day-by-day plan with "tonight" and day notes; read-only itinerary for Emma and Alex; visas / ESTA on the Passports page; import bookings from a code |
| 1.25 | Trip itinerary stage 2: trip flags (pick countries or any emoji); Overview shows Today / Next up and a Needs attention list (insurance, passports, visas / ESTA per country, balances due, still to book, nights with no bed); balance-due reminders; passport rows on a trip are tappable |
| 1.26 | Trip itinerary stage 3: 🖨 Print / save as PDF — full itinerary, one day, or a wallet card (two copies to cut out); choose what to include (refs, costs, day plans, insurance, passports); passport numbers off unless switched on |
| 1.27 | Custody weeks on Home and the Calendar (Settings › Family); daylight saving to-do to test smoke alarms and change clocks (April and October); Sunday 6pm "Your week ahead" push; 🎬 start a trip video project after a trip; ♻️ reuse a past trip with new dates; booking and pop-up forms keep their place when redrawn |
| 1.28 | 🗓️ Planner: an A4 landscape week-by-week page for any period. From a trip (🖨 › Planner) it shows bookings, day plans and where you sleep; from the Calendar (🖨) pick a month or dates and choose To Do, Items, Events, Projects, Get ready and Away (one or all) |
| 1.29 | Fix: phones re-link for push reminders every time the app opens (reminders had stopped because the phones had dropped off); Settings shows when this phone was last linked; reminder log shows who each push went to; booking type Tickets renamed 🎢 Attractions |
| 1.30 | Reminders: the phone's link is re-checked every time TaskForce comes to the front, dead links are replaced, and Home warns if reminders are off; Settings shows the last reminder delivered and how often the link was lost; a reminder that reaches no phone is tried again instead of being ticked off; the Sunday summary still arrives if GitHub runs late; GitHub jobs moved to Node 22 |
| 1.31 | Privacy: people are matched by Firebase User UID instead of email; example starter list; database rules no longer kept in the repo |
| 1.32 | **Day Trip** event type (one day, simpler trip page, no insurance or passport warnings); **Day trips & picnics** gear list; **+ New list** for your own gear lists; day trips can use day trip gear, camping gear or both; fix: tick boxes now show in the add-lists pop-up |

## Files
| File | What it is |
|---|---|
| `index.html`, `styles.css`, `app.js` | The app |
| `logic.js` | Due dates, repeats and reminder rules (shared by app and reminder job) |
| `store.js` | Saving and syncing (Firebase, or demo mode) |
| `seed.js` | Example starter list and default categories |
| `firebase-config.js` | Your Firebase settings and the two people |
| `sw.js` | Offline support and push notifications |
| `reminders/` | The hourly reminder job |
| `icons/` | App icon and notification badge |
| `.github/workflows/` | When GitHub runs the reminder and keep-alive jobs |
| `dropbox.js` | Dropbox backup |
| `README.md` | This guide |
