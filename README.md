# Bright Aura

Glow and Grow with India. Website for Bright Aura LED lights.

## Files
| File | What it is |
|---|---|
| `index.html` | Page content and text |
| `style.css` | Design. Colours and fonts are in `:root` at the top |
| `script.js` | Phone/WhatsApp numbers, filters, form, 3D orb |
| `favicon.svg` | Browser tab icon |
| `images/` | Your product photos |

## Before going live
1. In `script.js`, fill `phone` and `whatsapp` in `CONFIG`.
2. In `index.html`, replace `[YOUR SHOP ADDRESS]`.
3. Add photos to `images/` and update each `REPLACE IMAGE` line.

## Push to GitHub
Create an empty repository on GitHub, then run these inside this folder
(replace YOUR-USERNAME and the repository name):

    git init
    git add .
    git commit -m "Bright Aura website"
    git branch -M main
    git remote add origin https://github.com/YOUR-USERNAME/bright-aura.git
    git push -u origin main

No git? On the repository page choose "uploading an existing file" and drag in
everything inside this folder, including `images`.

## Put it online
- **GitHub Pages:** Settings > Pages > Deploy from a branch > `main` / root.
- **Vercel / Netlify:** import the repository. Framework: Other. No build command.

`index.html` must stay at the top level of the repository, or the site can show a 404 error.
