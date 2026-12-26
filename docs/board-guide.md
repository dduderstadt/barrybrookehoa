# Board guide: updating the website

This guide shows board members how to post meeting notes, other documents and announcements. You do everything in a web browser, and there is nothing to install.

Think of the website as a notice board with a sign-in sheet. You prepare your change on the side, look it over, and only then pin it up. On GitHub, the "on the side" copy is called a **branch**, and the request to pin it up is called a **pull request**. Nothing on the live site changes until the pull request is **merged**.

## Before you start

- You need a free [GitHub](https://github.com) account that has been given write access to the [website's repository](https://github.com/dduderstadt/barrybrookehoa). Ask the board member who manages the site to add you.
- Save your document as a **PDF** smaller than **25 MB**, which is GitHub's limit for browser uploads.

> **Everything you upload is public, for good.** Anyone can open the files in this repository, even before the change is merged. Deleting a file later removes it from the site, but the old copy stays in the repository's history. Before you upload, take out anything the whole internet shouldn't see, such as account numbers, or names and addresses tied to unpaid dues.

## Post meeting notes

There are two parts: upload the PDF, then add one line so that it appears in the list. Uploading alone does not make it show up.

### Part 1: Upload the PDF

1. Name the file with the meeting date, like the ones already there: `HOA Meeting 2027-06-07.pdf`.
2. Open the [`public/assets` folder](https://github.com/dduderstadt/barrybrookehoa/tree/main/public/assets).
3. Click **Add file**, then **Upload files**, and drag your PDF in.
4. In the message box, describe the change, such as "Add June 2027 meeting notes".
5. Choose the option to **create a new branch**, and click **Propose changes**.
6. On the next page, click **Create pull request**. Keep this page open, because you will come back to it.

### Part 2: Add it to the list

1. Near the top of the pull request, click the name of your new branch (the second of the two names). This takes you to your side copy.
2. Open `src`, then `app`, `documents`, `meeting-notes`, and `page.tsx`.
3. Click the pencil button to edit, and find this list near the top (yours may have more lines):

   ```tsx
   const meetingNotes: MeetingNotesEntry[] = [
     { date: "2026-06-08", label: "June 8th, 2026 Annual Meeting Notes", file: "HOA Meeting 2026-06-08.pdf" },
   ];
   ```

4. Copy a line that starts with `{ date:`, paste it as a new line at the top of the list, and change the three parts in quotes:

   ```tsx
   const meetingNotes: MeetingNotesEntry[] = [
     { date: "2027-06-07", label: "June 7th, 2027 Annual Meeting Notes", file: "HOA Meeting 2027-06-07.pdf" },
     { date: "2026-06-08", label: "June 8th, 2026 Annual Meeting Notes", file: "HOA Meeting 2026-06-08.pdf" },
   ];
   ```

   | Part | What it does |
   |---|---|
   | `date` | The meeting date. Residents don't see it, but each line needs a different one. |
   | `label` | The words residents see and click. |
   | `file` | The PDF's name, exactly as you uploaded it, including capitals, spaces and `.pdf`. |

   Keep the quotation marks, the curly braces and the comma at the end of the line. The site shows the list in the order you type it, so put the newest first.

5. Click **Commit changes...**, choose to commit directly to **your branch** (not `main`), and confirm.

Now follow [Check it and publish it](#check-it-and-publish-it).

## Post another kind of document

Use this for a document that isn't meeting notes, such as a form or a budget.

1. Upload the PDF as in [Part 1](#part-1-upload-the-pdf), but use a name with **no spaces**, such as `2027-budget.pdf`.
2. On your branch, open `src/app/documents/page.tsx` and click the pencil button.
3. Find the line that mentions "Meeting Notes". Add this line below it, changing only the file name and the words "2027 Budget":

   ```tsx
   <li className="hover:underline"><a href="/assets/2027-budget.pdf" target="_blank" rel="noopener noreferrer">2027 Budget</a></li>
   ```

4. Commit to your branch.
5. The home page has its own copy of this list. To show the document there too, make the same edit in `src/app/page.tsx`, near the bottom of the file.

In these two files, avoid apostrophes and quotation marks in the words residents see, because they stop the site from building. If you need one, type `&apos;` for an apostrophe or `&quot;` for a quotation mark.

## Post an announcement

Announcements appear on the home page, below the welcome message. There is nothing to upload, so this is a single edit.

1. Open [`src/lib/constants.ts`](https://github.com/dduderstadt/barrybrookehoa/blob/main/src/lib/constants.ts) and click the pencil button.
2. Scroll to the last part of the file, which starts with `export const ANNOUNCEMENTS`. When there are no announcements, it looks like this:

   ```tsx
   export const ANNOUNCEMENTS: Announcement[] = [];
   ```

3. Put your announcement between the square brackets, so that it looks like this:

   ```tsx
   export const ANNOUNCEMENTS: Announcement[] = [
     {
       title: "Annual meeting",
       date: "2027-05-17",
       body: "The annual meeting is on June 7th. All homeowners are welcome.",
     },
   ];
   ```

   To add another one later, copy everything from `{` to `},` and paste it just before the final `];`.

   - Write the date as year-month-day, with two digits for the month and day. Residents see it written out, as "May 17, 2027". The newest date always shows first, whatever order you type them in. An announcement goes up as soon as you publish it, even if its date is in the future.
   - Keep the text on one line, without pressing Enter. Web links in it won't be clickable. Apostrophes are fine, but don't use double quotation marks (`"`) inside it.

4. Click **Commit changes...**, choose to **create a new branch**, and click **Propose changes**. Then click **Create pull request**, and follow [Check it and publish it](#check-it-and-publish-it).

**To take an announcement down,** delete everything from its `{` to its `},` in the same way. Announcements never expire on their own, so remove them once they are out of date. When the list is empty, the whole section disappears from the home page.

## Replace the Covenants & Restrictions

1. Upload the new PDF as in [Part 1](#part-1-upload-the-pdf), with a new name and no spaces, such as `2027candr.pdf`.
2. On your branch, open `src/app/documents/candr/PdfViewer.tsx` and click the pencil button.
3. Find `fileUrl="/assets/2025candr.pdf"` and change only the file name.
4. Commit to your branch.

## Check it and publish it

1. Go back to your pull request. You can find it under the **Pull requests** tab.
2. Vercel, the service that hosts the site, builds a test copy of the site and adds a link to it on the pull request. Give it a few minutes. If the link asks you to sign in to Vercel, ask the board member who manages the site to check it for you.
3. Open that test copy, go to the page you changed, and **click your link** to make sure the right PDF opens. For an announcement, read it on the home page.
4. If Vercel reports a failure, don't merge. The usual cause is a missing quotation mark, brace or comma. Edit the file on your branch again and compare it with the examples here.
5. When it looks right, click **Merge pull request** and confirm. The live site updates by itself a few minutes later.
6. Check the [live site](https://barrybrookehoa.vercel.app).

## If something goes wrong

| What you see | What to check |
|---|---|
| The PDF isn't in the list | You did Part 1 but not Part 2, or the pull request isn't merged yet. |
| The link opens a "not found" page | The file name in the code doesn't match the uploaded name exactly. |
| GitHub won't accept the PDF | It is over 25 MB. Export a smaller version and try again. |
| The live site looks wrong after merging | Open the merged pull request and click **Revert**, then merge the new pull request that creates. |

The first time through takes the longest. If you'd like to practice, do every step except the merge, then click **Close pull request**. The live site won't change, but remember that the file you uploaded is still public, so practice with something harmless.
