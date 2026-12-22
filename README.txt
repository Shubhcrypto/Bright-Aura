BRIGHT AURA - SELECTED PRODUCT IMAGES
=====================================
Files: street-light.jpg, flood-light.jpg, highway-light.jpg, panel-light.jpg, cob-light.jpg
Size: 1200 x 860 (card size)

STEP 1: GitHub repo -> Add file -> Upload files -> upload these 5 jpg files -> Commit changes
STEP 2: index.html edit karo. Ctrl+F se product naam search karo (Street Light).
        Uske upar wale <svg>...</svg> ya purane <img> ko delete karke ye line paste karo:

<img src="street-light.jpg" alt="Street Light" class="product-img">
<img src="flood-light.jpg" alt="Flood Light" class="product-img">
<img src="highway-light.jpg" alt="Highway Light" class="product-img">
<img src="panel-light.jpg" alt="Panel Light" class="product-img">
<img src="cob-light.jpg" alt="COB Light" class="product-img">

(OUTDOOR / INDOOR badge wala code delete mat karna.)

STEP 3: style.css ke end me ye paste karo:

.product-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

STEP 4: Commit changes. Vercel ~30 second me live kar dega.
