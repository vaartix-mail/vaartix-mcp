# Vaartix

The `vaartix` tools send transactional email and look up emails and sending domains in the user's
Vaartix account. The first call opens a browser to sign in to Vaartix and choose what this
connection may do.

- `send_email` and `send_batch` send real email. Confirm the recipients, the From address and the
  content with the user before calling them. To try things out, send to a test address such as
  `delivered@test.vaartix.com`.
- On a new connection, sends are held for the user's approval in the Vaartix dashboard. When a
  tool reports a send as waiting for approval, say so: it hasn't been sent yet.
- Sending needs a verified domain. If one isn't verified, use `get_domain` to show the DNS records
  it needs.
- Vaartix is for transactional email (receipts, login codes, notifications), not bulk marketing.
