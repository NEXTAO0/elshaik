# alshaik · Security portfolio

A responsive, static portfolio with a violet halftone illustration, individual project pages, and a credentials section. The site follows the visitor’s system theme. The native theme switch works with JavaScript disabled. A small local script remembers the selected palette across pages when browser storage is available. All portfolio content and navigation also work with JavaScript disabled. The build uses Node.js built-ins and requires no package installation.

## Start here

1. Extract the folder. Review the three starter articles in `content/work.json` and the biography in `content/profile.json`. The articles are portfolio examples. Replace or personalize them before publishing. Add only material you are authorized to disclose.
2. Create a private personal GitHub repository. Upload the **contents** of this folder so that `vercel.json` and `build.mjs` are at the repository root. Include `.gitignore`. In GitHub Desktop you can commit the extracted folder directly.
3. In Vercel, create a project and import that repository. Give the GitHub integration access to this repository only. Use the repository root, the **Other** preset and Node.js 24.x. The included configuration specifies `node build.mjs` and the `dist` output directory. The project needs no environment variables. Deploy.
4. Open the deployment and follow each work card. Check the credentials and about links on a phone.
5. In the Vercel project's Domains settings, add your own domain. To use both the bare domain and www, add both and redirect one to your preferred address. At your DNS provider, enter the exact records Vercel displays for your project. Preserve your mail records. Wait for verification and open the site over HTTPS.

[Build settings](https://vercel.com/docs/builds/configure-a-build) · [Custom domain setup](https://vercel.com/docs/domains/set-up-custom-domain)

## Add a certificate

**Guided local option.** Install Node.js 24, open a terminal in this folder, and run:

```sh
node add-certificate.mjs
```

Enter the title, issuer, date, and optional verification link. The helper puts the newest entry first. In GitHub Desktop, review the change to `content/profile.json`, commit it, and push. Start from the current repository version each time.

**Browser-only option.** On GitHub, open `content/profile.json` and click the pencil. Replace the empty certificates array with your list. Here is the shape of one entry:

```json
"certificates": [
  {
    "title": "Your certificate title",
    "issuer": "Issuing organization",
    "date": "December 2026",
    "url": "https://example.org/your-public-verification-page"
  }
]
```

Use the issuer's public verification URL or omit the url field. For another certificate, place a comma between the two objects. Commit to your production branch to trigger the linked Vercel build.

## Edit work and profiles

- **New project** — copy an entire entry in `content/work.json`. Set a unique lowercase slug using letters, numbers, and hyphens. Edit the title, category, summary, and sections. Choose flow, layers, or register for the artwork. Move entries to set their display order. An optional top-level `url` on the entry adds an “Open project” button for a public repository or live project.
- **Profile links** — add entries to `profileLinks` in `content/profile.json`, for example `{"label":"GitHub","url":"https://github.com/YOUR-USERNAME"}`. They appear under About me.
- **Appearance** — edit `assets/style.css`. The homepage illustration is assets/halftone.png. Both theme palettes are defined at the top of the stylesheet.
- **Undo an edit** — revert the associated Git commit and push. The next successful production build publishes that version.

## Preview locally

From this folder run the following with Node.js 24 and Python 3 installed:

```sh
node build.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

On Windows, use `py -m http.server 8000 --bind 127.0.0.1 --directory dist`. Open http://127.0.0.1:8000 and rebuild after edits. The local preview server does not apply Vercel's response headers.

## Publishing permissions

The public site has no edit endpoint. Changes go through GitHub or your Vercel account. Keep your GitHub account as the only repository writer and your Vercel account as the only project administrator. Review connected apps and deployment tokens. Enable multifactor authentication for GitHub, Vercel, and the domain registrar. Store recovery codes privately. Protecting the registrar matters because DNS controls where visitors are sent.

Only generated pages and the three allowlisted assets enter the deployment. The build escapes content and accepts absolute HTTPS links without embedded credentials. Everything placed on the public pages, including credential links, is visible to visitors. Keep private evidence, access tokens and unpublished reports outside this folder.

The supplied Vercel headers restrict browser resource loading, framing, forms, referrers, and sensitive browser permissions. After connecting your domain, inspect the actual production response with `curl -I https://YOUR-DOMAIN`. Confirm HTTPS and the Content-Security-Policy header on the home page and a project URL. If you host somewhere else, configure the equivalent headers there.

[GitHub account protection](https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/configuring-two-factor-authentication)
