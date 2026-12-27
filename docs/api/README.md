# HTTP command sketches

These are planning sketches only.

They are not existing implemented endpoints.

Use appropriate GET requests for reads and protected commands for
state-changing operations.

Do not permit clients to arbitrarily assign a target referral state.

Potential routes:

Authentication:

- `/signup`
- `/login`
- `/logout`
- `/profile`

Demo:

- `/demo`
- `/demo/switch`
- `/demo/reset`

Inbox:

- `/inbox`
- `/notifications`

Companies and roles:

- `/companies`
- `/companies/{id}`
- `/companies/{id}/terms`
- `/roles`
- `/roles/{id}`
- `/roles/{id}/cases`

Invitations:

- `/invites`
- `/invites/{id}`
- `/invites/{id}/accept`
- `/invites/{id}/decline`
- `/invites/{id}/remind`

Connections:

- `/connections`
- `/connections/{id}/accept`
- `/connections/{id}/priority`

Referral cases:

- `/cases/{id}`
- `/cases/{id}/vouch`
- `/cases/{id}/disclosure`
- `/cases/{id}/consent`
- `/cases/{id}/accept-route`
- `/cases/{id}/decline`
- `/cases/{id}/withdraw`
- `/cases/{id}/timeline`

HR:

- `/hr/queue`
- `/cases/{id}/review`
- `/cases/{id}/shortlist`
- `/cases/{id}/interview`
- `/cases/{id}/offer`
- `/cases/{id}/join`
- `/cases/{id}/reject`

Use safe errors and appropriate validation feedback.

Derive the actor from the authenticated session.

Do not trust actor identity supplied by the client.
