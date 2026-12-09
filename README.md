# VeloraPay website

A plain static site (HTML/CSS, one small JS file). There's no build step, no cookies and no tracking.

```
index.html, how-it-works.html, security.html, about.html, contact.html, 404.html
assets/css/styles.css     <- all brand colours and fonts live in :root at the top
assets/img/logo.svg       <- placeholder logo (light backgrounds)
assets/img/logo-light.svg <- placeholder logo (dark backgrounds / footer)
favicon.svg
staticwebapp.config.json  <- Azure routing, 404 page, security headers
robots.txt, sitemap.xml
```

## Before go-live checklist (v2, 9 Dec 2026, aligned to the Equals PM Guidance v13.1)

VeloraPay is not FCA-regulated. Payroll accounts and payments are provided by Equals Money UK Limited.
Nothing on the site may suggest VeloraPay is regulated, is a bank, or holds or safeguards client money.

1. **Equals mandatory disclaimer (1.3):** replace the yellow `[EQUALS MANDATORY DISCLAIMER]` paragraph in the
   footer of every page (search for `disclaimer-placeholder`) with the exact wording from the current Equals
   Financial Promotions Guidance (Client Use), UK payment-services variant. Do not paraphrase.
2. **Marketing copy review (1.3):** check every page against the guidance's "words and phrases to avoid", then
   send Equals the page URLs and screenshots for sign-off. Flag any later change that mentions Equals.
3. **Complaints (1.4):** the homepage links to equalsmoney.com/complaints (in the "Need to make a complaint?"
   panel and the footer) and to complaints.html. Make sure the complaints inbox is monitored and complaints are
   forwarded to complaints@equalsmoney.com the same business day.
4. **Fees (2.1):** complete fees.html with the agreed tariff (Equals must approve retail pricing).
5. **Privacy policy:** fill in the bracketed items (ICO number, hosting location, retention periods) and have it reviewed.
6. **Footer company details:** company number, registered office, ICO number (every page).
7. **Contact inbox:** confirm hello@velorapay.co.uk exists and is monitored.
8. **Brand kit:** logo adoption is planned for January; swap the logo files then.

Evidence for Equals certification: a screenshot of each page's footer with its URL (1.3), and a screenshot of the
homepage showing the complaints link (1.4).

## Deploying to Azure Static Web Apps

### Option A: GitHub (recommended, auto-deploys on every push)

1. Create a GitHub repository (e.g. `velorapay-website`) and push the contents of this folder to the
   `main` branch, with `index.html` at the repository root.
2. Azure Portal → **Create a resource** → **Static Web App**.
   - Resource group: new or existing, e.g. `rg-velorapay-web`
   - Name: `velorapay-website`
   - Plan: **Free** is fine for a brochure site (choose Standard if you want an SLA)
   - Deployment source: **GitHub**. Sign in and pick the repo and the `main` branch
   - Build presets: **Custom**
   - App location: `/`  ·  Api location: *(blank)*  ·  Output location: *(blank)*
3. **Review + create**. Azure commits a workflow file to `.github/workflows/` in the repo and runs
   the first deployment (watch the repo's **Actions** tab). When it finishes, the site is live on a
   `*.azurestaticapps.net` address shown on the resource's **Overview** page.

### Option B: Command line (no GitHub)

1. Create the Static Web App as above, but choose **Deployment source: Other**.
2. On the resource, open **Manage deployment token** and copy the token.
3. From this folder (needs Node.js):
   ```
   npx @azure/static-web-apps-cli deploy . --deployment-token <TOKEN> --env production
   ```
   Keep the token secret. Anyone holding it can publish to the site.

### Custom domain: www.velorapay.co.uk

1. Static Web App → **Custom domains** → **+ Add** → **Custom domain on other DNS**.
2. Enter `www.velorapay.co.uk`. Azure shows a CNAME target (the `*.azurestaticapps.net` hostname).
3. At your DNS provider, create **CNAME `www` → that hostname**. Remove any existing A or CNAME
   record for `www` first.
4. Back in Azure, click **Validate**, then **Add**. Validation can take from a few minutes to an
   hour or so. Azure then issues and renews the HTTPS certificate for free.

### The bare domain (velorapay.co.uk, no www)

The apex domain can't be a CNAME. Pick one of these:
- **Simplest:** use your registrar's URL forwarding to send `velorapay.co.uk` →
  `https://www.velorapay.co.uk` (choose a 301 permanent redirect).
- **Or:** if your DNS is hosted in **Azure DNS**, add the apex as a second custom domain using
  TXT validation and an alias record that points at the Static Web App.

### After go-live

- Visit each page plus a nonsense URL (to check the 404 page), and the **Client sign-in** link.
- Run the domain through https://securityheaders.com to confirm the headers in
  `staticwebapp.config.json` are being sent.
- Submit `https://www.velorapay.co.uk/sitemap.xml` in Google Search Console.

## Editing pages

Edit the `.html` files directly. The header and footer are repeated on each page, so change all
six files (including `404.html`, which uses root-relative `/` links) when you update navigation
or the legal text.
