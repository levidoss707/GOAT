# TAMILGOAT V12 FINAL — clean static build

This version is intentionally a **clean rebuild**, not a patch over V10/V11.

## What is included

- Netflix-style dark responsive UI
- Relative asset paths, so it works on GitHub Pages project URLs
- Smooth menu/search/card transitions
- Home banner controlled from Admin
- Catalog CRUD from Admin
- Theme/banner controls from Admin
- Supabase email/password authentication
- Admin role check + Row Level Security
- Privacy page
- No framework/build step required
- Demo catalog works before Supabase is configured

## 1. GitHub upload

Upload the **contents of this folder** to the root of your GitHub repository.

The root must contain `index.html`, `css/`, `js/`, `assets/`, etc.

Do NOT put the whole `TAMILGOATMOVIES-V12-FINAL` folder inside another folder.

## 2. Supabase

Create a Supabase project.

Open SQL Editor and run `supabase-schema.sql`.

Then go to Authentication > Users and create your admin user with email/password.

Copy that user's UUID.

In SQL Editor run:

insert into public.profiles(id, role)
values ('YOUR-USER-UUID','admin')
on conflict (id) do update set role='admin';

## 3. Client config

Copy:

config.example.js -> config.js

Put in your Supabase project URL and **anon/public** key.

NEVER put the Supabase service-role key in config.js.

Because `config.js` is ignored by Git, it will not be committed to GitHub. For GitHub Pages, however, you must make the public client config available to the deployed site. The simplest option is to commit a config.js containing only the Supabase URL and anon key. The anon key is designed for browser use; security comes from RLS, not secrecy of the anon key.

## 4. Admin

Open:

/admin-login.html

Sign in with the Auth user you created.

The admin page checks:
1. Supabase session exists
2. The user's profile role is `admin`

Without both, access is rejected.

## 5. Adding catalog

In Admin > Catalog:
- title
- year
- category
- rating
- poster URL
- watch URL
- description
- featured

Click Save title.

The public home page reads the catalog directly from Supabase. You do NOT need to re-upload the website when changing catalog entries.

## 6. Banner/theme

Admin > Theme & Banner controls:
- banner title
- banner label
- banner background image URL
- accent color

Save and refresh the public site.

## 7. GitHub Pages

Settings > Pages:
- Source: Deploy from a branch
- Branch: main
- Folder: / (root)
- Save

Wait for the Pages deployment to finish.

## Important

This project is a catalog/front-end template. Only publish content you have the rights to distribute/link to. Replace the sample Privacy Policy with your final legal text before launch.

Cloudflare Turnstile can be added later by placing your site key in config.js and adding server-side verification through a Supabase Edge Function. Do not attempt to validate Turnstile secrets in browser JavaScript.
