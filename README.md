# VoteWatch PNG
Static site (HTML/CSS/JS) + Supabase (Auth, Postgres, RLS). No build step.
1. Supabase: SQL Editor > run `sql/schema.sql`. Authentication > URL Configuration: add your Vercel URL.
2. Edit `js/config.js` with your Project URL and anon key.
3. Push to GitHub, import the repo in Vercel (Framework: Other, no build command).
4. Approve a team: `update teams set status='approved' where team_name='Team Smith';`
