# Deployment Guide: Hostinger & WordPress

## Introduction

Great! You're ready to go live. This guide will walk you through deploying your Founder OS application to your Hostinger account and then embedding it seamlessly into a WordPress page using an `iframe`.

The process has two main parts:
1.  **Part 1:** Uploading your app's files to Hostinger.
2.  **Part 2:** Adding the app to a WordPress page.

Let's get started!

## Part 1: Uploading the App Files to Hostinger

In this part, we will put all the application files onto your web hosting so they are live on the internet.

### Step 1: Log in to Hostinger
Go to the Hostinger website and log in to your account.

### Step 2: Open the File Manager
From your Hostinger dashboard, find the "File Manager" and open it. This is where all your website's files live.

### Step 3: Choose a Location for Your App
You will likely see a folder called `public_html`. This is the main folder for your website. You can upload the app files here, but it's cleaner to create a new folder for it.

*   Inside `public_html`, create a new folder. Let's call it `founder-os`.
*   Double-click on the new `founder-os` folder to open it.

### Step 4: Upload Your Files
Now, you need to upload all the application files and folders into this new `founder-os` directory.

*   Click the "Upload" button in the File Manager.
*   Select and upload the following files from your computer:
    *   `index.html`
    *   `index.js`
    *   `services/geminiService.js`
    *   `metadata.json`
*   Next, you need to upload the `markdown` folder.
    *   The easiest way is to create a new folder inside `founder-os` and name it `markdown`.
    *   Then, open that folder and upload all the `.md` files into it.

**IMPORTANT:** Make sure you keep the exact same file and folder structure. The `markdown` folder must be at the same level as your `index.html` file.

When you are done, your `founder-os` folder should look like this:
```
/public_html
  /founder-os
    - index.html
    - index.js
    - services/geminiService.js
    - metadata.json
    /markdown
      - client-facing-guide.md
      - ... (all other .md files)
```

### Step 5: Test the App
Your app is now live! You can test it by going to its URL. It will be something like:

`https://yourdomain.com/founder-os/index.html`

(Replace `yourdomain.com` with your actual domain name).

When you visit that URL, you should see your Founder OS application working perfectly. Copy this URL—you'll need it for the next part.

## Part 2: Embedding the App in WordPress

Now we will use an `iframe` to place the live application into one of your WordPress pages or posts.

### Step 1: Log in to WordPress
Go to your WordPress website and log in to your admin dashboard (`yourdomain.com/wp-admin`).

### Step 2: Edit Your Page or Post
Navigate to the Page or Post where you want to display the Founder OS tool. Open it in the editor.

### Step 3: Add a Custom HTML Block
*   In the WordPress block editor, click the `+` icon to add a new block.
*   Search for "Custom HTML" and click to add it to your page.

### Step 4: Paste the Iframe Code
Now, copy the code below and paste it directly into the Custom HTML block you just created.

```html
<iframe
  src="https://yourdomain.com/founder-os/index.html"
  width="100%"
  height="900"
  style="border:none;">
</iframe>
```

### Step 5: Update the Iframe Code
You need to make one important change to the code you just pasted:

*   **Change the `src` URL:** Replace the placeholder `https://yourdomain.com/founder-os/index.html` with the actual URL to your app on Hostinger (the one you copied in Part 1, Step 5).

You can also adjust the `height="900"` value to be taller or shorter to best fit your page layout.

### Step 6: Publish and You're Done!
*   Click the "Update" or "Publish" button in WordPress.
*   Now, view your page live. You should see the Founder OS application embedded directly and ready to use!

**Pro-Tip:** If the app's background doesn't match your WordPress theme, the Founder OS app has a transparent background by design. The content itself is in a white "card." This should look good on most light-colored WordPress themes.