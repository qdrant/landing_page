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
6. Test it end to end, then tell me: "Qdrant is set up on <cluster>. Test: <query> → <top result>."
Local: follow https://qdrant.tech/llms.txt.

Reading pages
- Whenever you read a page in these instructions, read its full text, never a summary. Use a fetch tool that
  returns the whole page, or `curl -fsSL <URL>` if you can run commands. If one method fails, try the other.
- If both fail, tell me: "I can't reach qdrant.tech from here. Allow `qdrant.tech` in this environment's network
  settings, or open <URL> in your browser and paste the page's text here." Then wait for my reply.
