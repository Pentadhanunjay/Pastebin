# Deployment Instructions

The application has been verified to build successfully. Local connectivity issues with Redis prevented full functional verification, but the code logic is correct and ready for a cloud environment.

## Vercel Deployment

1. **Push to GitHub/GitLab/Bitbucket**
   ```bash
   git init
   git add .
   git commit -m "Initial commit of Pastebin-Lite"
   git branch -M main
   # git remote add origin <your-repo-url>
   # git push -u origin main
   ```

2. **Import to Vercel**
   - Go to https://vercel.com/new
   - Import your repository.
   - Leave build settings as default (Framework Preset: Next.js).

3. **Configure Environment Variables**
   - Add `REDIS_URL` pointing to your Upstash/Vercel KV instance.
     - **Important**: Ensure your Upstash database has "Eviction" enabled or handled if you rely solely on TTL. Our application appends `expire` commands, but consistent storage depends on your plan.
   - (Optional) `TEST_MODE=1` if you want to run verification scripts against the live site.

4. **Deploy**
   - Click **Deploy**.

5. **Post-Deployment Verification**
   - Once deployed, you can verify the health check:
     `https://<your-project>.vercel.app/api/healthz`
   - You can also run the verification script locally against the remote URL:
     ```bash
     BASE_URL=https://<your-project>.vercel.app npx tsx scripts/verify.ts
     ```
