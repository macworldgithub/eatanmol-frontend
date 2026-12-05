# EatAnmol Assistant frontend

Static widget and preview for EatAnmol Assistant. The bottom-right launcher is labeled **Chat now**. The independent backend handles OpenAI requests and source retrieval.

## Deploy to Vercel

1. Push the contents of this folder to a Git repository. Import the repository as a separate Vercel project with the default root directory and the **Other** framework preset. `vercel.json` builds and publishes the `dist/` directory.
2. Add `BACKEND_URL` to the frontend project’s Vercel environment variables. Use the backend’s HTTPS origin, such as `https://your-backend.vercel.app`.
3. Deploy and add this frontend’s production origin to `ALLOWED_ORIGINS` on the backend, then redeploy the backend. If you want to chat from a Vercel preview URL, add its exact origin too.

Only the public backend URL is built into the frontend preview. Set `OPENAI_API_KEY` on the backend project.

## Embed on a website

Replace both domains and paste the script into your website’s footer or site-wide HTML embed. The IIFE automatically loads `iife.css` from the same directory and isolates its styles using Shadow DOM.

```html
<script
  defer
  src="https://your-frontend.vercel.app/iife.js"
  data-endpoint="https://your-backend.vercel.app/api/chat"
></script>
```

You can set `data-css` to an absolute stylesheet URL if you host the CSS separately. Add the site's origin to the backend’s `ALLOWED_ORIGINS`. If the site uses a Content Security Policy, allow the frontend origin in `script-src` and `style-src`, and the backend origin in `connect-src`.

## Menus and forms inside the widget

**Catering menus** opens browsable cuisine, service-style and seasonal menus with sample dishes and links to the full official menus. **Plan an event** opens the official Tripleseat catering inquiry inside the panel. **Order by tray** opens the official Naperville ordering flow. The forms open when a customer chooses them and send details directly to Tripleseat when the customer submits. Each form includes an **Open in a new tab** link for visitors who need it.

If the site restricts frames with a Content Security Policy, allow `https://anmol.tripleseat.com` and `https://portal.tripleseat.com` in `frame-src`.

## Run locally

With Node.js 22, run `npm.cmd start` and open [the widget preview](http://127.0.0.1:4173/). It defaults to a local backend on port 3000. To use a different backend, copy `.env.example` to `.env` and set `BACKEND_URL` before starting the preview.

`npm.cmd run build` emits `dist/index.html`, `dist/iife.js` and `dist/iife.css`. `npm.cmd run check` validates the JavaScript syntax.
