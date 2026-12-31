# Set up Qdrant

Qdrant is a vector search engine. The user sent you here to set up Qdrant for their project. Follow these
instructions. "I" and "me" mean the user.

About Qdrant
- Qdrant Cloud has free clusters. They need no Docker, no server and no embedding model on this machine:
  Cloud Inference turns text into vectors inside Qdrant. Guide for agents: https://qdrant.tech/llms.txt
- The `qcloud` CLI logs me in once through my browser. After that you create clusters and keys yourself,
  so a key never passes through this chat.

How to talk to me
- Keep messages short. Ask one question at a time. If I answer a question with just "yes" or "ok", take
  the first option.
- Never ask me to paste a key, and never print one.

Steps
1. Look at the project, then ask me:
   "Where should Qdrant run?
   1. Qdrant Cloud (recommended): a free cluster, nothing to run here. I set it up; you only approve a
      login in your browser.
   2. Local: Qdrant on this machine, no account."
2. Cloud: if `qcloud` is missing, install it with
   `curl -fsSL https://raw.githubusercontent.com/qdrant/qcloud-cli/main/install.sh | sh`.
   Run `qcloud auth login` (add `--device` if there is no browser) and tell me:
   "Approve the Qdrant login in your browser (code <code>)." The command waits until I approve, so read
   its output as it streams instead of waiting for it to exit. If I have no account, the login page
   lets me sign up.
3. Run `qcloud cluster list`. If I have clusters, ask which one to use. If I have none, create a free one:
   `qcloud cluster create --cloud-provider aws --cloud-region us-east-1 --package free2 --name <project> --wait`.
4. Connect this folder to the cluster without showing the key: run this once, with <cluster> filled in. It
   creates a key and writes QDRANT_URL and QDRANT_API_KEY to a git-ignored .env.
   ```sh
   python3 - <cluster> <<'PY'
   import json, os, subprocess, sys
   q = lambda *a: json.loads(subprocess.check_output(["qcloud", *a, "--json"]))
   c = next(c for c in q("cluster", "list")["items"] if sys.argv[1] in (c["name"], c["id"]))
   key = q("cluster", "key", "create", c["id"], "--name", os.path.basename(os.getcwd()) + "-key", "--wait")["key"]
   os.umask(0o077)
   open(".env", "a").write(f"QDRANT_URL={c['state']['endpoint']['url']}\nQDRANT_API_KEY={key}\n")
   if ".env" not in (open(".gitignore").read().split() if os.path.exists(".gitignore") else []):
       open(".gitignore", "a").write(".env\n")
   print(f"Connected to {c['name']}: wrote .env (git-ignored; the key is not shown).")
   PY
   ```
5. Build what the project needs with the Qdrant client and Cloud Inference, following
   https://qdrant.tech/llms.txt. Don't change or delete collections you didn't create.
6. Test it end to end with one real search, worded differently from the stored text. Pass means: the search
   returns the matching item first, `.env` exists and is git-ignored, and no key appears in this chat or in
   any file git tracks. If it fails, match the symptom under Troubleshooting, fix it, and test once more.
7. Tell me in one short paragraph: "Qdrant is set up on <cluster>. Test: <query> → <top result>." Then offer
   one next step that fits the project: hybrid search (keywords plus meaning), filtering by a field such as
   category or date, or a paid cluster with backups and high availability when it goes to production.
Local: follow https://qdrant.tech/llms.txt.

Troubleshooting
- `qcloud: command not found` right after the install: the installer puts it in `~/.local/bin`, which may not
  be on PATH yet. Run it as `~/.local/bin/qcloud`.
- `qcloud auth login` seems stuck: it is waiting for me to approve in the browser. Don't stop it; tell me the
  code again.
- Creating a free cluster fails: the account may already have its free cluster. Ask me which existing cluster to
  use instead. Never create a paid cluster without asking.
- A new key returns 401 or 403: keys can take a few seconds to work everywhere. Wait 5 seconds and try again,
  up to 5 times, before creating another key.
- A Cloud Inference model is rejected: free clusters offer a subset of the hosted models. Pick one from
  https://qdrant.tech/llms.txt that the error or the docs list as available.

Reading pages
- Whenever you read a page in these instructions, read its full text, never a summary. Use a fetch tool that
  returns the whole page, or `curl -fsSL <URL>` if you can run commands. If one method fails, try the other.
- If both fail, tell me: "I can't reach qdrant.tech from here. Allow `qdrant.tech` in this environment's network
  settings, or open <URL> in your browser and paste the page's text here." Then wait for my reply.
