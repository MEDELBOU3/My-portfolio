# Mohamed El Bouanani — Portfolio redesign

A build-free, English portfolio for the existing `MEDELBOU3/My-portfolio` GitHub Pages repository. No Firebase setup, API keys, package install, or build step is required for this version.

## Review locally
Extract the archive, then run `python -m http.server 8000` in the extracted folder and open `http://localhost:8000/`. On Windows, `py -m http.server 8000` is another option. Opening `index.html` directly also shows the design and cases, but serving over HTTP avoids local-file browser restrictions on WebGL textures. Move the mouse across the hero and open any project card to see the motion. Touch and reduced-motion visitors get the still image. Browsers without WebGL can show a small image-based pointer effect; browsers without JavaScript can follow the case links directly.

## Integrate with the existing repo
Copy `index.html`, `main.js`, `style.css`, `work/`, and `assets/` to a new branch of the existing repository, keeping the other repository files intact. Merge only after reviewing. All URLs for bundled files are relative, so GitHub Pages can host the site under `/My-portfolio/`.

## Sources
- SM Engine: original captures `desert-view.png`, `city.png`, and `Water-System-Ocean.png` from [the project repository](https://github.com/MEDELBOU3/SM-Engine).
- Porsche: original `image.png` from [the Porsche 911 GT3 R repository](https://github.com/MEDELBOU3/porsche_992_gt3_r).
- SM HUB: original `images/app-cinema-catalog.jpg` and `images/discover-music-mode.jpg` from [the Android app repository](https://github.com/MEDELBOU3/SM-music-movie-android-app); composited side by side.
- Bundled GSAP/ScrollTrigger files retain their original license headers. Manrope's OFL is included.

## Scroll-led showreel
- The desktop showreel is pinned with GSAP ScrollTrigger. Scroll position drives three chapters, media reveals, copy, and the progress indicator. Scroll upward to reverse the sequence.
- Narrow or short viewports use full-width chapters without pinning. Reduced-motion visitors see the same content as static sections.
- Additional images are from the SM Engine and SM HUB project repositories. The About section uses the owner-provided SM Engine Creator portrait.

## Frame by Frame direction

The homepage uses an original generated campaign cover for the Kinetic Studies feature. The optional real render is the original ORRERY animation exported from SM Engine. There is no autoplay and the clip is fetched when played. The project stills in the technical case studies are original screenshots, not generated product UI. The Porsche crop and the SM HUB two-device composition are derived from project images already in this repository.

The horizontal feature strip uses GSAP ScrollTrigger on wide, tall desktop viewports, native swipe/scroll on narrow ones, and a reduced-motion layout without pinning. The archive preview supports pointer and keyboard focus, and the lab print supports pointer reveal plus a Show Original control.
