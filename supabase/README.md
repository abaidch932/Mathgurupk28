# Math Guru PK — Supabase + Vercel Deployment Guide

## Part 1: Set Up Supabase (Database + Auth)

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and create a new project.
2. Open **SQL Editor** → **+ New query**.
3. Copy everything from `supabase/schema.sql`, paste it, and click **Run**.
4. Open another **+ New query**.
5. Copy everything from `supabase/seed.sql`, paste it, and click **Run**. *(This adds **Class 9** and **Class 10**.)*

## Part 2: Create & Authorize Your Admin Account

1. In Supabase Dashboard, go to **Authentication → Users → Add user → Create new user**.
2. Enter your admin email and password.
3. Check **Auto Confirm User** and click **Create user**.
4. Copy the generated **User UID** for that user.
5. Open **SQL Editor → + New query** and run:
   ```sql
   insert into public.admin_users (user_id)
   values ('PASTE-YOUR-USER-UID-HERE');
   ```

## Part 3: Copy Your 2 Supabase API Keys

1. Go to **Project Settings → API** (or **API Keys / Data API**).
2. Copy ONLY these two values:
   - **Project URL** (`https://xxxxxxxx.supabase.co`)
   - **anon public** key (or **Publishable** key)
3. **Never** copy or use the `service_role` / secret key in frontend code or Vercel env vars.

## Part 4: Deploy on Vercel

1. Push this project to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import that repository.
3. Vercel automatically detects Vite using `vercel.json`:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Open **Environment Variables** and add both variables:
   - `VITE_SUPABASE_URL` = your **Project URL**
   - `VITE_SUPABASE_ANON_KEY` = your **anon public** key
5. Click **Deploy**.

## Part 5: After Deploying

1. Visit your Vercel URL and confirm Class 9 and Class 10 load.
2. Scroll to the very bottom footer and click **Admin Login** (or visit `/admin/login`).
3. Sign in with the admin email and password you created in Part 2.
4. Add your Chapters, Exercises, Google Drive PDF links, and YouTube lecture links.

## Local Development (Optional)

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_public_key
```

Then run:

```bash
npm install
npm run dev
```

## Notes

- Make sure Google Drive PDFs are shared as **"Anyone with the link → Viewer"** so students can preview and download them.
- Make sure YouTube videos have **Embedding enabled**.
- Never commit `.env` to GitHub (`.gitignore` already excludes `.env*`).
- If you change environment variables on Vercel, trigger a **Redeploy** so Vite rebuilds with the new values.
