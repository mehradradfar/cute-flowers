# Back-office demo on Vercel

This branch only. `api/index.py` runs the Django back office on Vercel from `demo/db.sqlite3`
(the starting catalogue plus three test orders and one test message) and `demo/static` (collected static files).
Changes reset whenever Vercel restarts the server, so the real shop runs on Render (see the main README).

Rebuild the demo data: `python demo/build.py`
