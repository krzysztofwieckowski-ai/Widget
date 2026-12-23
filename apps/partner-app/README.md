# Partner App — Frontend POC

> **Update 22.12.2026 – MVP panels.** The Admin panel and the Partner panel now follow the MVP tickets
> (epics MWA-639, MWA-640, MWA-729) and the FE drafts of 22.12: new navbar and light theme,
> establishments (list, form, establishment page with Details / Working hours / Partners / Reports / Widget installation),
> Mowaamah app section (Translators report, Translators and volunteers), Partner dashboard with the
> „Start receiving calls?” modal, recent calls of the establishment (no separate call history page), login lock and Forgot password.
> Demo logins are listed on the login page (Admin, Partners in different situations, blocked accounts). Any password.
> The sections below describe the earlier PoC and are partly out of date.

The partner's (employee's) side of the 3-Way Call product: log in, receive an accessibility call,
join it, bring in a translator, end the call and see it in the history.

**Frontend only.** No backend, API, database, real authentication, Agora/WebRTC, audio or video.
All data is mocked, and every state change lives in React state.
The PWD widget is a separate app (`apps/accessibility-widget`). This app does not embed it or talk to it.
Incoming calls are simulated with a demo button instead.

## Run

```bash
npm install            # from the repository root
npm run dev:partner    # http://localhost:3002
```

The app has two roles. It is a mock login: any non-empty password works.

| Login | Role |
| --- | --- |
| `admin` | **Admin Panel**: partner companies, consultants, statistics |
| `partner` | **Partner Portal**, as the demo consultant Sarah Ahmed (Al Rawdah Bank) |
| an email of a consultant (e.g. `sarah@example.com`, `omar@example.com`, `layla@example.com`, or one the admin added) | **Partner Portal**, as that consultant (of their company) |
| any other valid email | **Partner Portal**, as the demo consultant Sarah Ahmed (Al Rawdah Bank) |

All data (companies, consultants, call history) is shared in memory between the two roles for the whole browser session. It resets when the page is reloaded.

## Demo flow

1. **Login.** An empty field or an invalid email shows an error.
2. **Dashboard.** Shows the consultant (Sarah Ahmed, Al Rawdah Bank), an **Offline ⟷ Available** switch (*Busy* is set automatically during a call), incoming calls and recent calls.
3. **Demo tools → Simulate incoming call.** A *New accessibility call* card appears (CALL-001, Al Rawdah Bank). The partner is alerted in several ways:
   - a **ringtone**, generated with Web Audio, with no audio file. It stops when the partner joins, clicks *Silence ringtone*, or after 30 s.
   - a badge on *Dashboard* in the navigation
   - the browser tab shows the call (`src/hooks/useTabCallIndicator.ts`): the **favicon** turns into a phone with a pulsing green dot (visible even on narrow or pinned tabs), and the **title** reads *(1) Incoming call · …* — in a background tab it blinks every second between *📞 Incoming call* and the normal title. Both are restored once the call is answered or declined.
   - a screen-reader announcement
   - when the tab is in the background, a **system notification**. Clicking it brings the partner back to the app.
   - **Simulate in 5 s** gives you time to switch to another tab or app, so you can hear the ringtone and see the system notification. Permission for system notifications is asked once, when a consultant signs in.
   - A consultant only ever receives calls for their **own company**; there are no branches. The simulated call always comes from the consultant's company widget, and the dashboard and history only list the calls this consultant handled.
   - If the status is not *Available*, the call is not routed to Sarah.
   - **Decline** rejects the call. It stops the ringtone and the notification, and logs the call in the history as *Declined*. No banner is shown; a screen reader announces the decline.
4. **Join call.** Opens the call screen in a **lobby**. A status panel in the **middle of the camera view** shows what is happening. At the start only Sarah (you) is in the room, and the call is **not started yet** (*Not started*, *Waiting for all participants · 1 of 3 joined*, dashed stage). The partner status becomes *Busy*, and the navigation is hidden.
5. **The others join automatically**, one after the other, 4 seconds apart. There is no button to press. First the user (*Waiting for the user to join…* → *The user is joining…*, joined after about 4 s), then the translator (*Looking for an available translator…* → *Translator found: Ahmed Ali. Connecting…*, joined after about 8 s in total).
   **No video before the call starts:** until all three are in the room, nobody's picture is shown; people who have joined appear as avatars marked *Joined*, and the pictures only appear when the call starts.
   **Layout** (same as the PWD widget's call page): the PWD user is the large main view; the translator (bottom left) and you (bottom right) are smaller views in the corners. Each view shows a role icon with a caption (**USER**, **PARTNER**, **TRANSLATOR**); there are no photos.
   **The call only starts once all three roles are present:** the panel briefly confirms *All participants joined. The call has started.*, the timer starts, the status becomes *Connected · 3 participants*, and the start is announced to screen readers. This matches the widget's one-call rule.
6. **Mute / Camera.** These are visual-only toggles, available in the lobby and during the call.
7. **End call.** A confirmation dialog opens (*End this call?* with Cancel / End call). After you confirm, a **Call ended** screen opens with a 1–5 star rating, the same as for the PWD in the widget (frontend only, the rating is not stored); *Close* takes you to the Dashboard with an *Available* status. The call appears in *Recent calls* and *History*.
   In the lobby, the red button is **Leave** (*Leave before the call starts?*). Leaving cancels the call (no rating screen; the Dashboard shows a short notice), and it is saved in the history as *Cancelled*.
8. **Demo: someone left or dropped.** Above the call controls, a dashed *Demo: simulate* strip has three buttons: *User leaves / drops*, *Translator leaves / drops* and *My connection drops*. Any of them ends the whole call (no reconnection in the MVP). The call ends for everyone and you land on the Dashboard with a dismissible banner with the reason (e.g. "The call ended because the user left or lost the connection."), like the translator's Home screen. The call is logged as completed if it had started, otherwise as cancelled.
9. **History.** Each call shows date, duration, call ID and its result: *Completed*, *Cancelled* or *Declined*. There is no translator yes/no field, because a call only runs with a translator. The call language is not stored in the history.

Switch **EN | العربية** at any point, including during a call. The whole layout switches to RTL, and the current screen and call state are kept. The language choice is saved in `localStorage`.

## Admin Panel

Sign in with `admin` and any password.

- **Companies.** One table: company, number of consultants, completed calls. **Add company** (next to the title) opens a separate page with the company name; *Create company* generates its key (`twc_live_…`, what links the company's PWD widget to it) and takes you to the new company's page. Duplicate names are rejected.
- **A company** (click its name; you also land here right after adding one): one summary line (completed calls, total and average call time), then four sections as **tabs** (consultants, availability hours, monthly report, widget installation) (keyboard: arrow keys, Home, End): **Consultants** (with a count; the person responsible, then the list, and the add form last, as one row: first name, last name, email, *Add*), **Monthly report** and **Widget installation**. A half-filled form is kept when you switch tabs.
  - **Embed script**: a ready-to-send snippet with the company key, with *Copy script*. The company pastes it before `</body>` on its website; the `data-company-key` attribute tells us which company each call comes from:

    ```html
    <!-- 3-Way Call accessibility widget -->
    <script
      src="https://widget.3waycall.example/embed.js"
      data-company-key="twc_live_7f3a9c21e4b0d58a"
      async
    ></script>
    ```

    The script address is a placeholder (`.example` is a reserved domain); set `VITE_WIDGET_SCRIPT_URL` in `apps/partner-app/.env.local` to change it. The loader `embed.js` itself is not part of this POC yet: the bank website still embeds the widget with its own iframe.
  - **Company key** on its own, with *Copy key*.
  - **Assign consultant**: first name, last name and email (all required); the company is the one you are on. The consultant can then sign in to the Partner Portal with that email and receives all of this company's calls. An email can belong to only one consultant.
  - **Person responsible for consultants**: the company contact saved in *Monthly report* (a single contact per company; Al Rawdah Bank has one, Najd Insurance and Sahl Telecom do not, so there the section links to *Monthly report*). Each consultant has a **Send access details** button, which sends their sign-in details to this contact, who passes them on; it stays disabled until a contact is saved. The message holds the portal address, the consultant's login (email) and a link to set a password; no password is ever sent in plain text. The row then shows *Access details sent on …*. Demo only: nothing is really e-mailed.
  - **Remove** a consultant (with confirmation). Their past calls stay in the statistics.
  - **Deactivate company** (button next to the company name, with confirmation; *Activate company* reverses it). A deactivated company shows a *Deactivated* badge (also in the Companies table), and its consultants cannot sign in to the Partner Portal (they see "Your company is deactivated. Contact Mowaamah Operations."). Its data, consultants and call history are kept. Mock only: the widget app does not read this state.
  - **Availability hours** (tab): the days (Sunday to Saturday, checkboxes) and the time range (*From* / *To*, Riyadh time) when the company's Partner takes calls. At least one day is required and the end must be later than the start. Defaults for a new company: Sunday to Thursday, 08:00-16:00. Mock only: stored in the Admin Panel; the widget still uses its own demo hours (`?scenario=outside-hours`).
  - **Monthly report.** The company's single contact (*contact name* and *contact email*; it also receives the consultants' access details), plus a checkbox *Send the report automatically every month*. The report covers the previous calendar month and is sent on the 1st: who handled the calls (per consultant: completed, cancelled, declined, total time), totals, and the list of all calls in the month. The card shows the next send date and a **preview** for any month that has calls (the period selector); *Send test report* only confirms on screen. Demo only: nothing is really e-mailed, and the contact is kept in memory like the rest. Al Rawdah Bank has a contact already, the other companies have none.
- **Statistics.** Three numbers (completed calls, total call time, average call), then the same per company in a table. A completed call is one where the PWD user, the consultant and the translator all joined; only completed calls count towards call time.

Calls made in the Partner Portal appear in the statistics straight away. Example: add a company, assign a consultant, log out, sign in as that consultant, take a call, log out, sign in as `admin` again.

In the Partner Portal, the signed-in person is shown as a **Consultant** of their company (dashboard, profile and call screen), and their history lists only the calls they handled.

## Incoming call alerts: what works when

| Situation | What the partner gets |
| --- | --- |
| Partner App open and visible | Card, ringtone, nav badge, screen-reader announcement |
| Partner App open in a **background tab** or minimised | Ringtone (audio was unlocked by the earlier login click), system notification (if permission was granted at sign-in), blinking tab title and phone favicon |
| Partner App **closed** | Nothing. This would need Web Push (service worker + a push server) or a desktop/mobile app. That is out of scope for this frontend-only POC. |

Browsers only allow sound after the user has interacted with the page. The login click unlocks audio for the whole session.

## Visual design

The look is inspired by [Takamol Holding](https://takamolholding.com/en). It is a dark theme with:

- a near-black navy background (`#070713`) with soft violet and cyan glows
- dark cards (`#14141a`, `#313131` border, 24 px radius)
- the violet brand colour `#5a5cff` and a violet → indigo → cyan gradient
- a floating glass navigation bar
- pill-shaped buttons and large bold headings

The login screen uses the gradient "hero" with a glass card.
The call screen colours each role from the same palette: PWD user indigo-slate, partner violet, translator cyan-blue.

Contrast is kept at 4.5:1 or higher for all text. Violet text and links use the lighter `#9d9eff`. The saturated `#5a5cff` is only used for fills and borders.
The focus ring is cyan (`#15d3ff`).

The PWD widget (`apps/accessibility-widget`) uses the same theme and the same role colours, so both sides of the call look like one product.

## Structure

```
src/
├── App.tsx                 # flow state: session, page, incoming/active call, history, language
├── components/             # Header, LanguageSwitcher, StatusSwitch, StatusBadge, OutcomeBadge, IncomingCall,
│                           # ParticipantCard, CallControls, ConfirmDialog, Notice, icons
├── pages/                  # Login, Dashboard, Call, CallEnded (rating), History, Profile; Admin/ (AdminApp, Companies, Company, Statistics)
├── mock/                   # companies + consultants, partner (mock login), calls (+ routing), translator
├── i18n/                   # en.ts, ar.ts — all UI text, no hardcoded strings in components
├── types/                  # shared TypeScript types
├── utils/format.ts         # durations, dates (Gregorian, Latin digits), localized names
└── index.css               # all styles, grouped by section, logical (RTL-safe) properties
```

## Accessibility

- Semantic HTML: `header` / `nav` / `main`, headings, a `fieldset` of native radios for the status, `table`, `dl`, and a native modal `<dialog>`.
- Focus moves to the page heading on each screen change. In the end-call dialog, focus starts on *Cancel*, focus is trapped, and `Esc` cancels.
- Visible focus rings, targets of at least 44 px, and text contrast of at least 4.5:1.
- Status is never shown by colour alone: dots always come with text, and selected states also change shape or border. Pressed toggles use `aria-pressed` and a slashed icon.
- Live announcements cover incoming calls, status changes, translator progress, the call start and mic/camera changes.
- RTL uses `dir="rtl"` on `<html>` and CSS logical properties. Directional icons are mirrored. LTR values (emails, IDs, durations) are isolated with `dir="ltr"`.
- `prefers-reduced-motion` turns off the ringing pulse and the spinners' animation.
