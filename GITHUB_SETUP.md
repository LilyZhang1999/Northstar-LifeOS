# Publish Northstar LifeOS v1.1 to GitHub

## Recommended repository

GitHub account: https://github.com/LilyZhang1999
Suggested repository name: `Northstar-LifeOS`

This repository holds **application source code only**. It does **not** contain your browser's saved daily check-ins, career applications, or personal data. Keep JSON/CSV exports private.

## Without Git commands

1. Open https://github.com/new and sign in.
2. Repository name: `Northstar-LifeOS`. Choose **Private** for an initial personal tracker unless you intentionally want to share the source and its default copy.
3. Create an empty repository, without pre-creating a README or .gitignore (they are included here).
4. Click **uploading an existing file** on the repository's empty page, or **Add file → Upload files**.
5. Upload the contents of this extracted folder (not the outer ZIP; include hidden `.gitignore` if your file picker shows it).
6. Use a commit message such as `Initial Northstar LifeOS v1.1` and **Commit changes**.

## Git commands (alternative)

After creating an empty repository with the same name, from this folder:

```bash
git init
git add .
git commit -m "Initial Northstar LifeOS v1.1"
git branch -M main
git remote add origin https://github.com/LilyZhang1999/Northstar-LifeOS.git
git push -u origin main
```

GitHub will ask you to authenticate using an available secure method if required. Do not paste access tokens into chat or source files.

## Optional GitHub Pages

If you decide to make this personal tracking app publicly accessible, in repository Settings → Pages → Build and deployment select **Deploy from a branch** → `main` / `(root)`, then save. For a public repository, the static site is usually at:

`https://LilyZhang1999.github.io/Northstar-LifeOS/`

Pages publication exposes the app's source and default text. **Pages does not back up or synchronize localStorage data.** Use export/import when changing device or origin. On a public device, browser data can be viewed by anyone with access to that browser profile. Do not use the app for confidential immigration/health/research information.

## Verify after publishing

- `index.html`, `styles.css`, `app.js`, `README.md` appear at repository root.
- The page renders and Daily Log opens.
- Daily Log: create a record, open it again from history, edit, refresh, verify.
- Export JSON and keep it separately from the public GitHub repository.