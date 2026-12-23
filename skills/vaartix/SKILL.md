---
name: vaartix
description: Send transactional email through Vaartix and find out what happened to it. Use when the user wants to send a receipt, notification or test email, check whether an email was delivered or why it bounced, or get a sending domain verified.
---

# Vaartix

Vaartix sends transactional email (receipts, login codes, notifications) from India. These tools
work on the user's Vaartix account:

| Tool | Use it to |
| --- | --- |
| `send_email` | Send one email, now or at a scheduled time |
| `send_batch` | Send up to 20 emails in one call |
| `cancel_email` | Cancel an email that's still scheduled |
| `list_emails` | Find recent emails by status, text, days, tag, domain, date range or traffic |
| `get_email` | Read one email's status and its event timeline |
| `list_domains`, `get_domain` | Check sending domains and the DNS records they need |

The first call opens a Vaartix sign-in, where the user chooses what this connection may do.

## Before sending

Sending delivers real email to real people. Before `send_email` or `send_batch`:

1. Show the user the From address, every recipient, the subject and the body, and get a clear yes.
2. Send from a verified domain. If you're unsure, call `list_domains` first.
3. To try things out, send to a test address instead. Nothing reaches an inbox, and no verified
   domain is needed if the sender is also at `test.vaartix.com` (for example
   `hello@test.vaartix.com`):
   - `delivered@test.vaartix.com` is delivered
   - `bounced@test.vaartix.com` bounces
   - `complained@test.vaartix.com` is reported as spam

Vaartix is for transactional email only. Don't use it for newsletters, cold outreach or other bulk
mail.

## After sending

- **Waiting for approval:** on a new connection, sends are held until an owner or admin of the
  Vaartix team approves them in the dashboard. Tell the user the email hasn't gone out yet. Don't
  send it again.
- **Refused:** a send can be refused by the connection's limits (recipients, From addresses,
  hourly or daily caps). Pass the message on to the user as written; the connection's settings in
  the Vaartix dashboard decide what's allowed.

## Checking what happened

Call `get_email` and read its status:

| Status | Meaning |
| --- | --- |
| `queued`, `sending` | On its way |
| `scheduled` | Waiting for its send time; `cancel_email` can still stop it |
| `sent` | Handed to the mail servers |
| `delivered` | The recipient's mail server accepted it |
| `delivery_delayed` | A temporary problem, such as a full mailbox; delivery is retried |
| `bounced` | Permanently refused: the address doesn't exist or won't take mail |
| `complained` | The recipient marked it as spam |
| `suppressed` | Not sent: every recipient is on the suppression list |
| `failed` | Refused before delivery; the email's error says why |
| `canceled` | A scheduled email that was canceled |

For a bounce or a delay, the event timeline carries the receiving server's reply: quote it, and
explain it in plain words. Addresses that bounce or complain are suppressed, so later emails to
them aren't sent.

## Getting a domain verified

Call `get_domain`. A domain needs these DNS records at the user's DNS provider:

- a DKIM TXT record at `vaartix._domainkey.<domain>`
- an MX record and an SPF TXT record on the return-path subdomain, usually `vxmail.<domain>`
- a DMARC TXT record at `_dmarc.<domain>` (recommended)

Copy names and values exactly from `get_domain`; the DKIM key is unique to each domain. Vaartix
checks every 10 minutes for 72 hours, and most domains verify within an hour. The return-path
records don't change where the domain's normal email goes.
