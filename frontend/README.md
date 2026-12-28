# Walk through the React demo

Start with the [local setup](../README.md). In the browser network panel,
watch the session and roles requests. Keep passwords, tokens and cookies private.

1. [main.tsx](src/main.tsx) reads the current session on mount. It selects
   the sign-in form, HR workspace or professional view. Only the theme preference
   goes into local storage.
2. [SignIn.tsx](src/SignIn.tsx) uses React state for the selected sample account,
   password visibility and pending/error feedback. The password input resets on
   account change. After sign-in a new page load obtains the rotated CSRF token.
3. [Workspace.tsx](src/Workspace.tsx) loads recent roles, then keeps the title in
   a controlled input. Submit sends one POST. The 201 response updates the list
   without a full reload. React renders each title as text.
4. [api.ts](src/api.ts) defines the TypeScript contracts and sends the CSRF header.
   A type definition helps the editor but cannot enforce permissions.
5. [DemoController](../src/main/java/com/referralnetwork/hiring/DemoController.java)
   validates the title and checks the authenticated user's company membership on
   the server. The write and updated list share a database transaction.

For a small learning exercise, change the UI to show how many characters remain
in the title. Derive it directly from the existing title state. Test an empty
title, the 100-character boundary and a small screen.
