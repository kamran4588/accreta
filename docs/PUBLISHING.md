# Publishing Accreta on GitHub

Six steps, about 30 minutes, most of it waiting for GitHub to build the app. At the end you'll have the project page, a download website on GitHub Pages, and a release with the Windows installer.

## 1. Create the repository

1. Sign in at [github.com](https://github.com), click **+** (top right) → **New repository**.
2. **Repository name:** `accreta`
3. **Description:** `Your screen time as a living 3D island. Every app becomes a mountain that grows with your minutes. Free, open source and private, for Windows.`
4. Choose **Public**. Leave *Add a README*, *.gitignore* and *license* unticked (they're already in the files).
5. Click **Create repository**.

## 2. Upload the files

1. Unzip **Accreta-GitHub-Repo.zip** and open the `accreta` folder inside it.
2. In File Explorer, turn on **View → Show → Hidden items** so you can see the `.github` folder and the `.gitignore` file.
3. On your new repository page, click **uploading an existing file**.
4. Select **everything inside** the `accreta` folder (Ctrl + A) and drag it onto the page.
5. Check `.github` is in the list. Commit message: `First release of Accreta`. Click **Commit changes**.

Then open the **Actions** tab. If GitHub asks, click **I understand my workflows, go ahead and enable them**. **Build Accreta** runs for about 5–10 minutes; a green tick means the app built.

## 3. Turn on the download website

1. Go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Go to **Actions → Website** (left list) → **Run workflow** → **Run workflow**.
4. About a minute later the website is live:
   - `https://YOUR-GITHUB-USERNAME.github.io/accreta/` (the download website)
   - `https://YOUR-GITHUB-USERNAME.github.io/accreta/app/` (Accreta in the browser, with sample data)
5. The website works out your username and your latest release by itself. Nothing in it needs editing.
6. In the repository, open **README.md**, click the ✏️ pencil, use **Ctrl + F** to find each `YOUR-GITHUB-USERNAME` and replace it with your username, then **Commit changes**.

## 4. Publish version 1.0.0

1. On the repository's main page, click **Create a new release** (right side, under Releases).
2. **Choose a tag** → type `v1.0.0` → **Create new tag: v1.0.0 on publish**.
3. **Release title:** `Accreta 1.0.0`. Leave the description empty; it fills in automatically.
4. Click **Publish release**.
5. About 10 minutes later the release has two files: the installer (`.exe`) and the portable version (`.zip`).

The website's **Download** buttons now go straight to these files.

## 5. Finish the page

1. Click the ⚙️ next to **About** on the main page.
   - **Website:** `https://YOUR-GITHUB-USERNAME.github.io/accreta/`
   - **Topics:** `screen-time` `digital-wellbeing` `productivity` `windows` `electron` `threejs` `low-poly` `data-visualization` `privacy` `open-source`
   - Tick **Releases**; untick **Packages** and **Deployments**. Save.
2. **Settings → General → Social preview → Edit → Upload an image** → `docs/images/social-preview.jpg`. This is the picture people see when your link is shared on LinkedIn or WhatsApp.

## 6. Check it like a stranger

Open your repository in a private browser window:

- [ ] The README shows the banner, the moving island and the screenshots.
- [ ] The website opens, and its **Download .exe** and **Download .zip** buttons download the files.
- [ ] **Try it in your browser** opens the island.
- [ ] The installer installs, and the island starts filling within 10 minutes of use.
- [ ] `docs/Accreta-Brand-Guide.pdf` opens.
- [ ] Sharing the website link in a LinkedIn draft shows the island preview image.

## Releasing an update later

1. Upload the changed files the same way as step 2. The website updates by itself.
2. Add a line at the top of `CHANGELOG.md` describing what changed for the person using it.
3. Create a release with the next number: `v1.0.1` for fixes, `v1.1.0` for new features.
