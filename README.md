# Summarist

Install dependencies with `npm install`, then run `npm run dev` and open the
local URL printed by Vite. The page needs the Vite server; opening `index.html`
directly will not run React.

The homepage is assembled in `src/App.jsx` from the section components in
`src/components/`. Shared styles are in `src/App.css`.
The reader sidebar and its styles live in `src/components/SideNav.jsx` and
`src/components/SideNav.css`. It appears on reader pages, including For You,
but not on the public homepage or pricing pages.

After signing in or continuing as a guest, users see the For You page. Its
selected, recommended, and suggested books come from the Summarist books API,
with requests in `src/booksApi.js`. Selecting a book shows its details; signing
out returns to the homepage.
Book details are fetched by the book's unique ID from the single-book API.
Their `/book/<id>` URLs can be opened or refreshed without signing in; older
`?book=<id>` links also work. Deployment hosts must serve `index.html` for
book-detail, library, settings, player, pricing, choose-plan, and checkout paths.
Signed-in users, including guests, can search for titles or authors on reader
and pricing pages using the books search API.
Read and Listen require sign-in; premium books lead to `/choose-plan`,
while free books lead to `/player/<id>`, where signed-in users can read the
summary, adjust its text size using the sidebar controls, and play available
audio. The pricing page is available at
`/pricing` and `/choose-plan`; subscriptions have not yet been implemented,
so all users are currently treated as unsubscribed. Selecting a plan opens a
checkout preview at `/checkout/yearly` or `/checkout/monthly`; payment fields
and submission are disabled and no subscription or charge is created. Settings shows the current
account's email (or guest status) and links to the available plans. Premium badges and client-side routing do
not protect content served directly by the external books API.

My Library stores book details in Cloud Firestore under each user's ID. Create
a Firestore database and publish `firestore.rules` before using this feature.
Guests can save books, but their anonymous account and library may be lost
after signing out or clearing browser data. Highlights and Help &
Support are not yet implemented.

## Authentication

Create a Firebase project and register a web app in the Firebase console. Copy
`.env.example` to `.env.local` and fill in the web app's Firebase configuration
values. Enable **Email/Password**, **Email link (passwordless sign-in)**,
**Google**, and **Anonymous** in Authentication > Sign-in method, and add your
site's domain to Authentication's authorized domains.
Restart the Vite server after changing environment variables.

Forgot password sends a Firebase sign-in link, not a password reset. The user
confirms their email address after opening the link. Firebase may create an
account for a new email address; it can also remove an unverified password when
the address is verified via the link. Use a publicly reachable HTTPS site for
links that need to work on other devices; `localhost` only works on the device
running the development server.

The Firebase web configuration is public client configuration, not a server
secret. Do not put service account credentials or other secrets in `VITE_`
variables. Registration, Google login, and guest login require a configured Firebase
project; without one, the modal displays a setup error.
# summarist
