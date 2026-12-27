# Update your website without code

You change things in a form. The website rebuilds itself and the new version is live in about two minutes.

## Part 1: put the website online (once, free, only a browser needed)

**A. Make the repository**

1. Go to https://github.com and sign up or sign in.
2. Press **+** at the top right, then **New repository**.
3. Name it `bhumi-portfolio`. Choose **Public** (free website hosting needs this). Leave the README switch off. Press **Create repository**.

**B. Switch on the website**

4. In the repository open **Settings**, then **Pages** in the left menu.
5. Under **Build and deployment**, set **Source** to **GitHub Actions**. (If Pages is not ready while the repository is empty, do this right after step C.)

**C. Upload the files**

GitHub takes up to 100 files at a time, so upload in two rounds. Unzip `bhumi-portfolio.zip` first and open the folder.

6. On the repository's **Code** page choose **uploading an existing file**. Drag in **only the `content` folder**. Wait for the list to finish, then press **Commit changes**.
7. Choose **Add file, Upload files**. Drag in **everything else** in the folder: `.github`, `public`, `scripts`, `src` and all the loose files. Wait, then press **Commit changes**.
8. Check that the Code page now lists `.github`, `content`, `public`, `scripts`, `src` and `package.json`. On a Mac, press Cmd + Shift + . in Finder to see names that start with a dot.

**D. Get your link**

9. Open the **Actions** tab. **Publish website** is running. A green tick means it is live, usually after two or three minutes. If it is red because Pages was off, do step 5, then open the run and press **Re-run all jobs**.
10. Your link is in **Settings, Pages**, and looks like this:

    `https://YOUR-GITHUB-USERNAME.github.io/bhumi-portfolio/`

## Part 2: connect the form (once)

1. Open https://app.pagescms.org and choose **Sign in with GitHub**.
2. When asked, install the Pages CMS app on your account. Allow **only** the `bhumi-portfolio` repository.
3. Open `bhumi-portfolio`. You will see **My details**, **My work**, **Services** and **About me**.

Shortcut: adding `/admin/` to the end of your website address opens the form. Only people with access to your GitHub repository can change anything.

## Change your phone number

**My details**, type your ten digits in **WhatsApp number**, **Save**. Every WhatsApp button uses it.

## Add a new website you made

1. **My work**, add an item to the list.
2. Fill in the **name**, upload a **main picture** (a screenshot of the first screen), paste the **website link** and write **one short sentence**. That is enough. The rest is optional.
3. Drag it to where you want it. The first one is shown first, and the Home page shows the first nine.
4. **Save**.

Pictures are cropped and made small for you, and the light in the 3D room is taken from the picture.

**Hide a project:** switch off **Show on my website**. **Remove it:** delete the item from the list.

## See if it worked

Wait about two minutes and refresh the website. If nothing changed, open the **Actions** tab on GitHub: a green tick means it is live, a yellow dot means it is still working, a red cross means the last change failed and the old version is still online.

## Undo a change

On GitHub, open the file in the `content` folder and press **History** to see every earlier version.

## Good to know

- Everything in this repository is public. Never put passwords or private client details in it.
- Only add results you can prove, and ask clients before showing their work.
