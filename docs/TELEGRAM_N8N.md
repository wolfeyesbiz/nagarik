# Telegram community dispatch

NAGARIK dispatches to **one n8n webhook**. The workflow owns Telegram credentials and maps admin-selected destination labels to group chat IDs. This is intentional: a bot can post only where a group owner has added it and granted the needed permission.

## One-time setup

1. In Telegram, open `@BotFather`, create a bot, and store its token only in n8n's Telegram credential.
2. Add that bot to each authorised NGO, community, government, or scheme group. Make it an admin where Telegram requires it to send messages/media.
3. Create an n8n workflow: **Webhook** → validation/route lookup → **Telegram: Send Media Group**. Use destination labels from the payload to select only approved chat IDs.
4. Put the n8n production webhook URL in `backend/.env` as `N8N_COMMUNITY_WEBHOOK_URL`. Optionally set `PUBLIC_APP_URL` for a formal-letter link. Do not put either a bot token or webhook URL in `frontend/js/config.js`.

## Webhook body

The `nagarik.community_dispatch.v1` JSON body contains `destinations` and `report`: an AI/civic summary, tracking ID, ward, category, severity, structured location, formal-letter text/link, and `photos` (evidence URLs). n8n should reject unknown destination labels and download or pass each photo URL to Telegram's **Send Media Group** action.

For production, evidence URLs must be short-lived, authenticated download URLs reachable by n8n. Browser-only data URLs from local demo mode are deliberately never sent externally.

## Using the panel

Run the frontend in API mode with a real Supabase session, sign in as a platform admin, and open **NAGARIK Administrator Console**. Choose a report and one or more approved route labels. The server posts the payload to n8n and records a `community_dispatch` audit entry after n8n accepts it.
