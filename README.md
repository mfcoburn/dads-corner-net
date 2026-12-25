# Dad's Corner – dadscorner.net

Static website for dadscorner.net, built with [Eleventy](https://www.11ty.dev/) and hosted on Vercel.

## Project structure

```
src/
├── _includes/base.njk   # Shared layout: <head>, header, menu, footer
├── index.html           # Home page
├── about.html
├── contact.html
├── state-laws.html      # State picker
├── state-laws/          # One page per state
├── tools.html           # List of tools
├── timesharing-calendar.html  # Overnight calculator (logic in js/timesharing.js)
├── court-prep/          # Court prep checklist, one page per state
├── _data/courtprep/     # Checklist items, deadlines and rule links for each state
├── 404.html
├── css/  js/  images/   # Copied to the output as they are
api/contact.js           # Vercel function that emails contact form messages
eleventy.config.js       # Build configuration
vercel.json              # Vercel build, security headers, redirects
```

Each page holds only its own content, with its title and description at the top.
To change the menu or footer everywhere, edit `src/_includes/base.njk`.

## Developing locally

Requires Node.js 18 or later.

```bash
npm install
npm start        # http://localhost:8080, reloads on save
npm run build    # writes the finished site to _site/
```

## Deploying

The live site is hosted on Vercel. `vercel.json` sets the build command, output
folder, security headers and the redirect from `dadscorner.net` to
`www.dadscorner.net`.

## Contact form

The form posts to `api/contact.js`, a Vercel function that emails the message through
[Resend](https://resend.com). Set these in Vercel under **Settings → Environment
Variables**, then redeploy. Never commit the API key.

| Variable             | Value                                                              |
|----------------------|--------------------------------------------------------------------|
| `RESEND_API_KEY`     | API key from Resend (sending access is enough)                     |
| `CONTACT_TO_EMAIL`   | Address that receives the messages                                 |
| `CONTACT_FROM_EMAIL` | Sender on a domain verified in Resend, e.g. `Dad's Corner <contact@dadscorner.net>` |

`npm start` serves only the pages. To run the form locally, use `npx vercel dev`.

## License

Personal / private use.
