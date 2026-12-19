# FindWaterQuality.org starter website

A responsive static website starter using:
- HTML, CSS and JavaScript
- Supabase JS v2 (public browser key only)
- Leaflet + OpenStreetMap/CARTO tiles

## 1. Configure Supabase

Open `config.js` and replace:
- `YOUR_SUPABASE_PROJECT_URL`
- `YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY`

Find the project URL and publishable/anon key in your Supabase project's API settings.

**Security:** Never place a `service_role` key, secret key, database password, or other privileged credential in frontend code or GitHub. The browser key is public by design; security depends on Row Level Security policies.

## 2. Database expectations

The dashboard expects these existing tables and fields:
- `countries`: `name`, `iso2`
- `water_sources`: `name`, `source_type`, `latitude`, `longitude`
- `water_quality_results`: `verification_status`

The public read policies should expose only appropriate records. In particular, the dashboard count includes only records with `verification_status = 'verified'`.

## 3. Preview locally

You can use VS Code with the Live Server extension, or run a simple local web server from this folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## 4. Publish with GitHub and Cloudflare Pages

1. Upload these four files to the root of your `findwaterquality` GitHub repository.
2. In Cloudflare, open Workers & Pages > Create > Pages > Connect to Git.
3. Select the `findwaterquality` repository.
4. Framework preset: `None`.
5. Build command: leave blank.
6. Build output directory: `/` (or `.` if Cloudflare requires a relative directory).
7. Deploy.
8. Add `findwaterquality.org` and `www.findwaterquality.org` as custom domains in the Pages project and follow Cloudflare's DNS instructions.

## 5. Important content and data safeguards

- Do not invent water-quality readings or imply that a TDS/pH reading alone proves water is safe.
- Keep source references, sampling dates, methods, units and verification status with measurement records.
- Explain that information is educational and that drinking-water safety should be confirmed by relevant authorities or accredited laboratories.
- Add affiliate disclosures before publishing affiliate links.
