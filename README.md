# Parth Aquaguard Service - Document Dashboard

## Folder structure

Keep this structure. Do not rename the inner app files; each application can use the same filenames because they are in separate folders.

```text
parth-aquaguard-dashboard/
│  index.html          # Home page
│  styles.css          # Home page styling
│  script.js           # Home page JavaScript
│  README.md
│
├─ contract/
│   ├─ index.html      # Your existing Contract app HTML
│   ├─ styles.css      # Your existing Contract app CSS
│   └─ script.js       # Your existing Contract app JavaScript
│
├─ quotation/
│   ├─ index.html      # Your existing Quotation app HTML
│   ├─ styles.css      # Your existing Quotation app CSS
│   └─ script.js       # Your existing Quotation app JavaScript
│
└─ invoice/
    ├─ index.html      # Your existing Invoice app HTML
    ├─ styles.css      # Your existing Invoice app CSS
    └─ script.js       # Your existing Invoice app JavaScript
```

## Add your three existing applications

1. Extract this ZIP.
2. Open the extracted `parth-aquaguard-dashboard` folder in VS Code.
3. Copy the three files from your Contract folder into the new `contract` folder.
4. Copy the three files from your Quotation folder into the new `quotation` folder.
5. Copy the three files from your Invoice folder into the new `invoice` folder.
6. Keep each app's images (such as `logo.png`) inside that same app folder. If an app uses other assets, copy those too.
7. Do not overwrite the root `index.html`, `styles.css`, or `script.js`. Those are for the home page.

## File naming convention

- Home page: `index.html`, `styles.css`, `script.js`
- Each app folder: `index.html`, `styles.css`, `script.js`
- Folder names: lowercase, one word: `contract`, `quotation`, `invoice`
- Asset names: lowercase, e.g. `logo.png`

## Run locally

Open the root `index.html` with VS Code Live Server. Select Contract, Quotation, or Bill/Invoice to open that app.

## Deploy to Vercel

1. Upload/push the complete root folder (including all three app folders) to the same GitHub repository.
2. In Vercel, import that repository.
3. Set Framework Preset to **Other** and leave the Root Directory as `./`.
4. Deploy. The root `index.html` becomes the home page, and each card opens its app folder.

Important: all three app folders and their assets must be included in the GitHub repository. The ZIP contains the dashboard and empty app folders; copy your existing app files into them as described above.
