# Search indexing check

`.github/workflows/seo-indexing.yml` runs `check.mjs` every Monday, and on demand from the Actions tab.
It keeps one GitHub issue, labelled `seo-indexing`, open while something needs fixing and closes it when
the check is clean. To run it locally: `node scripts/gsc/check.mjs`.

It checks two things for every URL in the live sitemap:

- **The site:** returns 200, has one canonical tag pointing to itself, is not noindex, and its internal links work.
- **Google's index:** the status from the Search Console URL Inspection API. Skipped until credentials are set.

This repository is public, so the report has page URLs and index status only, never search traffic.

## Connect Search Console

Search Console's "Add user" screen rejects service accounts with "email not found", a bug Google acknowledged in
2026. These steps verify the service account through DNS instead, which makes it an owner of the property.

1. In Google Cloud, create a project and enable the **Google Search Console API** and **Site Verification API**.
2. Create a service account with no project roles, then create a JSON key for it.
3. Run `node scripts/gsc/grant-access.mjs token key.json` and add the value it prints as a TXT record on the root
   of corvolabs.com. Add it beside any existing `google-site-verification` record, and keep it: access depends on it.
4. Run `node scripts/gsc/grant-access.mjs verify key.json`. If the record is not found yet, wait and rerun.
5. Store the key without committing it: `gh secret set GSC_SERVICE_ACCOUNT_JSON < key.json`. Delete the file.

The script assumes a Domain property. For a URL-prefix property, set the repository variable
`GSC_PROPERTY` to the exact prefix, such as `https://corvolabs.com/`.

## What Google does not offer

- The API has no list of the pages behind a Page indexing email. It only reports on URLs you ask about,
  so non-sitemap URLs (such as `?utm_source=` variants) must be looked up in Search Console.
- "Validate fix" and "Request indexing" are buttons in Search Console, not API methods. The separate Indexing API
  accepts only job postings and livestreams.

## Reading the emails

| Reason | Meaning |
| --- | --- |
| Alternate page with proper canonical tag | Working as intended, unless a listed URL is in the sitemap |
| Page with redirect | Working as intended for `www`, `http` and trailing-slash URLs |
| Duplicate without user-selected canonical | A page is missing its canonical tag |
| Not found (404) | Fix it if we link to the URL; otherwise ignore it |
| Crawled / Discovered, currently not indexed | No technical fault. Better internal links and content help |
