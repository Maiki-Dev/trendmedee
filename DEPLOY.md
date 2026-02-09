# Vercel Deployment Guide

This project is ready to be deployed on [Vercel](https://vercel.com).

## Prerequisites

- A GitHub, GitLab, or Bitbucket account.
- A Vercel account.

## Steps

1.  **Push to Git:**
    - Push this project to a repository on GitHub (or GitLab/Bitbucket).

2.  **Import to Vercel:**
    - Log in to Vercel.
    - Click **"Add New..."** -> **"Project"**.
    - Select your repository.

3.  **Configure Project:**
    - Vercel will automatically detect that this is a **Next.js** project.
    - **Build Command:** Leave as default (`next build`).
    - **Output Directory:** Leave as default (`.next`).
    - **Install Command:** Leave as default (`npm install`).

4.  **Environment Variables (Crucial):**
    - Expand the **"Environment Variables"** section.
    - Add the following variables (copy values from your local `.env.local` file):
        - `NEXT_PUBLIC_SUPABASE_URL`
        - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

5.  **Deploy:**
    - Click **"Deploy"**.
    - Wait for the build to finish.

## Troubleshooting

- If images are not loading, ensure the Supabase URL is correctly added to `next.config.ts` (already done) and the environment variables are correct.
- If you see database errors, check your Row Level Security (RLS) policies in Supabase.
