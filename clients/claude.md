# Claude (claude.ai and Claude Desktop)

SonaVid is added as a **custom connector**. Connectors live on your claude.ai account, so once
added it works in the browser, the desktop app and the mobile apps.

1. Open [Customize → Connectors](https://claude.ai/customize/connectors), select **Add**, then
   **Add custom connector**.
2. Name: `SonaVid`. Server URL: `https://sonavid.com/mcp`. Select **Continue**.
3. For sign-in, choose **API key**, paste your `sv_live_…` key and send it as
   **Authorization: Bearer**.
   If your dialog shows **Request headers** instead, choose **No sign-in**, add the header
   `authorization` with the value `Bearer sv_live_…` (include the word `Bearer` and the space).
4. Select **Add**.

On Team and Enterprise plans an Owner adds the connector under
[Organization settings → Connectors](https://claude.ai/admin-settings/connectors); a key entered
there is shared by everyone in the organization, so use a key with a
[per-key budget](https://sonavid.com/docs/authentication).

## Check it works

Start a new chat, make sure SonaVid is switched on in the **+** menu under **Connectors**, and ask:

> What's my SonaVid credit balance?

---

Steps checked against
[Add a connector that isn't in the directory](https://claude.com/docs/connectors/custom/add-unlisted)
on 2026-12-04.
