# Iris: Image Reconnaissance & Intelligence System

Iris is a photo forensics website. You drop in a photo and it:

- reads all the hidden metadata (camera, settings, dates, GPS)
- tracks the GPS location on a 3D globe (turns to the country, highlights it, then pinpoints the spot)
- checks if the photo was edited (ELA heatmap, hidden thumbnail, dates, software, compression)
- looks for AI-generation markers (C2PA, IPTC, Stable Diffusion, ComfyUI…)
- asks an AI analyst (Groq, free) for a second opinion and answers your questions
- compares two photos, maps the route of many photos, makes a privacy-safe copy and writes a report
- **AI Video Check:** tells you how likely it is that a video was made or changed by AI, using four checks (AI labels in the file, real-camera fingerprint, a visual check by the Groq AI, and the Sightengine AI detector)

Everything runs on your computer. Only the AI features send anything out: a resized copy of the photo, or 9 still frames of a video, and only when you click the button.

---

## 1. Setup in VS Code (first time only)

1. **Install Node.js** (the LTS version) from https://nodejs.org and **VS Code** from https://code.visualstudio.com.
2. **Unzip** `iris.zip`. You get a folder called `iris`.
3. In VS Code: **File → Open Folder…** → choose the `iris` folder.
4. Open the terminal: **Terminal → New Terminal**.
5. Install the libraries (takes 1 to 3 minutes, needs internet):
   ```
   npm install
   ```
6. **Add your free Groq key** (for the AI analyst):
   - Go to https://console.groq.com/keys, sign up and click **Create API Key**. Copy it.
   - In VS Code, right-click `.env.example` → **Copy**, then right-click the empty space → **Paste**.
   - Rename the copy to exactly `.env`.
   - Open `.env` and paste your key after `AI_API_KEY=` (no spaces, no quotes). Save.
7. **Optional: add Sightengine keys** (for the AI detector, check 4 of the AI Video Check):
   - Make a free account at https://sightengine.com. In the dashboard, open **API keys** and copy your **API user** and **API secret**.
   - Add two lines to `.env`:
     ```
     SIGHTENGINE_USER=your-api-user
     SIGHTENGINE_SECRET=your-api-secret
     ```
   - The free plan gives 2,000 operations a month (max 500 a day). One video check uses about 9 to 18 (Iris shows the exact number after each check).
   - Without these keys, everything else still works. The AI Video Check just runs 3 of its 4 checks.

## 2. Run it

```
npm run dev
```

The browser opens at **http://localhost:5173**. Two things run together in the terminal:
`web` (the website, in red) and `ai` (the AI server, in grey). The `ai` line says whether your Groq key and Sightengine keys were loaded. To stop, click the terminal and press **Ctrl + C**.

Use **Chrome or Edge**. The globe needs graphics acceleration (Chrome: Settings → System → "Use graphics acceleration when available" must be on).

## 3. How to use it in class (2-minute demo)

1. Wait for the intro, or click to skip it.
2. Click the sample **Park trail**. The case file decodes in.
3. Click **Track location**. Watch the globe turn to the USA, highlight it, and pin the spot.
4. Press **3** for Device & time. Scroll down to the sun check.
5. On the Case screen, also load **Edited trail (lab-made)**. Press **4** (Authenticity): score 20/100, and the **Hidden thumbnail** tab still shows the wooden post that was removed.
6. Press **7** (Compare) with both trails: Iris lines them up and lights up the removed post.
7. Press **5** (AI analyst) → **Run analysis**.
8. Press **8** (Safe share): shred the metadata, download the clean copy.
9. Press **9** (Report) → **Download report**.
10. Press **0** (AI video). Click the demo **Phone recording (lab-made)**: the frames develop on the film strip and the camera fingerprint says "Likely real".
11. Click **Run AI checks**. The visual check and the detector score every frame; the verdict updates.
12. Use **Load a demo…** → **AI-labelled clip**: the "made by AI" label in its XMP decides the verdict. Then **Re-exported clip**: the same video as the phone recording, but saved again by FFmpeg, so the camera traces are gone and the file alone says "Unclear".
13. Click **Report** on that screen to download the AI video report.

Point to make in class: the phone recording's iPhone metadata was written in by us. A fingerprint can be faked, so Iris never trusts one check on its own. That is why checks 3 and 4 look at the pictures.

Keys **1 to 9** switch screens, and **0** opens the AI Video Check. Every screen has a **Replay** button that plays its animations again.

---

## 4. The files, in the order to read and test them

The zip already has every file in the right place. This is what each one does, in a sensible order to study or present.

### Step 1: the project itself
| File | What it does |
|---|---|
| `package.json` | The list of libraries and the commands `npm run dev`, `npm run build`, `npm start`. |
| `vite.config.js` | Vite (the dev server) settings. Sends `/api` calls to the AI server. |
| `index.html` | The empty page React fills in. |
| `.env.example` | Template for your secret settings. Copy it to `.env`. |
| `src/main.jsx` | Starts React, loads the fonts and the three stylesheets. |

### Step 2: look and feel
| File | What it does |
|---|---|
| `src/styles/base.css` | Colours (black and safelight red), fonts, buttons, inputs. |
| `src/styles/shell.css` | Layout: side navigation, top bar, shutter transition, intro, drop overlay. |
| `src/styles/screens.css` | The styles for the photo screens. |
| `src/styles/video.css` | The styles for the AI Video Check (film strip, scanner, verdict, check cards). |
| `src/components/IrisLogo.jsx` | The aperture-eye logo. Its blade maths also drives the shutter. |
| `src/components/Intro.jsx` | Loading screen: red eye → blades close → logo and name decode → blades open. |
| `src/components/Shutter.jsx` | The camera-shutter transition between screens. |
| `src/components/Decode.jsx` | The "random letters lock into the real text" effect. |
| `src/components/Icons.jsx` | The line icons. |
| `src/components/NavRail.jsx` | Left navigation (keys 1 to 9, and 0 for AI video). |
| `src/components/TopBar.jsx` | Logo, the photos in the case, the active file's hash. |
| `src/components/ScreenHeader.jsx` | Title + Replay button, and the label/value fields. |
| `src/components/ErrorBoundary.jsx` | If one screen fails, shows a message instead of a blank page. |
| `src/App.jsx` | Puts it all together and switches screens through the shutter. |

### Step 3: the forensic engine (`src/lib/`)
| File | What it does |
|---|---|
| `store.jsx` | Keeps the photos and videos of the case and runs the analysis when one is added. |
| `metadata.js` | Reads EXIF, GPS, XMP, IPTC, ICC and PNG data with the exifr library. |
| `structure.js` | Reads JPEG segments and compression tables (quality, software fingerprint) and PNG text blocks. |
| `hashes.js` | MD5, SHA-1 and SHA-256 for chain of custody. |
| `image.js` | Decoding (including iPhone HEIC), brightness, visual fingerprint, hidden-thumbnail check. |
| `ela.js` | Error Level Analysis heatmap. |
| `forensics.js` | The rules: editing clues, AI markers, score and verdict, "why there is no GPS". |
| `geo.js` | Offline country and nearest-town lookup. |
| `sun.js` | Sun position at the photo's place and time. |
| `faces.js` | Face detection (on-device AI model) and blurring. |
| `report.js` | Builds the printable HTML report. |
| `ai.js` | Talks to the AI server and prepares the facts for the model. |
| `format.js` | Small text helpers (dates, sizes, coordinates). |
| `nav.js`, `useTween.js` | Screen switching and animation helpers. |
| `video/index.js` | The video pipeline: structure → labels → frames → fingerprint → first verdict → hashes. |
| `video/boxes.js` | Reads the inside of MP4/MOV files box by box (ftyp, moov, trak, udta, uuid…) without loading the whole video. |
| `video/labels.js` | Check 1: content credentials (C2PA), the IPTC "made by AI" code, AI tool names. |
| `video/fingerprint.js` | Check 2: device, OS, GPS, track names, frame-rate pattern, FFmpeg traces, length, sound. |
| `video/frames.js` | Takes 9 frames with a hidden video player and a canvas; builds the contact sheet. |
| `video/verdict.js` | Combines the 4 checks into the AI likelihood and verdict. |
| `video/hash.js` | MD5, SHA-1, SHA-256 of big videos in 8 MB pieces (hash-wasm). |
| `video/report.js` | The AI video report (HTML). |

### Step 4: the ten screens (`src/screens/`)
| File | Screen |
|---|---|
| `HomeScreen.jsx` | 1 Case: upload, samples, case summary with the halftone "darkroom print". |
| `LocationScreen.jsx` | 2 Location: the globe, Track location, movement map. |
| `DeviceScreen.jsx` | 3 Device & time: camera, exposure dials, timeline, sun check. |
| `AuthenticityScreen.jsx` | 4 Authenticity: score, ELA, hidden thumbnail, checks, AI markers, hashes. |
| `AnalystScreen.jsx` | 5 AI analyst: verdict and chat. |
| `VideoScreen.jsx` | 0 AI video: player, film strip with per-frame scores, verdict, the four check cards, report. |
| `MetadataScreen.jsx` | 6 Metadata: every tag, search, JSON export. |
| `CompareScreen.jsx` | 7 Compare: two photos, auto-alignment and difference map. |
| `SafeShareScreen.jsx` | 8 Safe share: blur faces, shred metadata, download a clean copy. |
| `ReportScreen.jsx` | 9 Report: case details and download / print. |

### Step 5: the AI server
| File | What it does |
|---|---|
| `server/server.js` | Holds your key, sends the photo and facts to Groq, returns the answer. After `npm run build` it also serves the finished website. |
| `server/ai-core.js` | The shared AI logic (talks to Groq). Used by `server.js` on your computer and by the `api/` files on Vercel. |
| `api/health.js`, `api/analyze.js`, `api/chat.js` | The same three AI routes as small Vercel functions, so the live site has the AI analyst too. |
| `api/video-analyze.js`, `api/video-detect.js` | The AI Video Check routes: the visual check (Groq) and the detector (Sightengine). |
| `vercel.json` | Tells Vercel how to build the site (`npm run build`, folder `dist`). |

### Step 6: ready-made pieces and data
| Folder | What it holds |
|---|---|
| `src/components/reactbits/` | React Bits components we used: DecryptedText, EvilEye, Noise, HalftoneReveal, Scanner, Shredder, PixelTransition, CountUp, TextType, StatusMark, TargetCursor, Radar. |
| `public/textures/` | The red Earth texture (made from Natural Earth shapes and NASA imagery) and its relief map. |
| `public/data/` | Country borders and a list of 24,000 towns for the offline place lookup. |
| `public/models/` | The face-detection AI model. |
| `public/samples/` | The demo photos, and the three lab-made demo videos (`videos.json` lists them). |

---

## 5. How each feature works (for your viva)

- **Metadata:** cameras write EXIF tags into the file. Iris parses every block (EXIF, GPS, XMP, IPTC, ICC) without changing the file.
- **Hashes:** a fingerprint of the exact bytes. Record it at collection. If one byte changes, the hash changes.
- **Location:** GPS tags are degrees/minutes/seconds; Iris converts them to decimal, finds the country with a point-in-polygon test on Natural Earth borders, and the nearest town with the haversine distance formula. It never guesses location from the picture.
- **ELA:** the photo is saved again at 90% JPEG quality and the difference per pixel is shown as a heatmap. Areas with a different compression history behave differently.
- **Hidden thumbnail:** cameras store a tiny preview inside the file. Editors often forget to update it, so a cropped or retouched photo still carries the original preview.
- **Compression tables:** phones and cameras use their own JPEG tables; editing software uses standard libjpeg tables. Standard tables on a "camera" photo mean it was re-saved by a program.
- **Clock check:** the GPS satellite time is compared with the camera's clock.
- **Sun check:** from the GPS position and time, Iris computes where the sun was. Daylight in a photo taken when the sun was below the horizon means the time or place was changed.
- **AI markers:** Content Credentials (C2PA), the IPTC "trained algorithmic media" source type, and the generation settings Stable Diffusion, ComfyUI and InvokeAI write into PNG files. Markers can be removed, so absence proves nothing.
- **AI analyst:** a vision language model on Groq (`qwen/qwen3.8-27b` by default) receives a 1024 px copy of the photo plus all the measured facts and returns a structured verdict. The API key stays on the server.
- **Face blur:** an SSD MobileNet v1 neural network (face-api) finds faces in the browser.
- **Safe share:** the pixels are redrawn into a new JPEG, which drops every metadata tag; Iris then re-reads the new file to prove 0 tags are left.
- **Compare:** the two photos are aligned automatically (it finds where a cropped copy sits inside the original), then the pixel difference is shown.
- **Movement map:** photos are sorted by GPS time; speed between stops flags impossible travel.

### AI Video Check

- **Check 1, AI labels:** MP4 and MOV files are a tree of "boxes" (`ftyp`, `moov`, `mdat`…). Iris reads only the small boxes and looks for C2PA content credentials (in a `uuid` box), the IPTC digital source type `trainedAlgorithmicMedia` in XMP, and names of AI video tools in the metadata. A clear label decides the verdict (92 or more). Iris reads C2PA but does not verify its signature.
- **Check 2, camera fingerprint:** points for traces of a real camera (make and model, OS version, GPS, Apple "Core Media" or Android track names, a frame rate that varies slightly, the index box at the end) and against (written by FFmpeg, fixed frame rate, a round 5 or 10 second length, no sound, no date). On its own this check stays between 15 and 65 out of 100, because a missing fingerprint can also mean a re-exported or WhatsApp video.
- **Check 3, visual check:** Iris takes 9 frames with a hidden `<video>` element and a canvas, puts them in one numbered grid image (a contact sheet) and sends it with the measured facts to the Groq vision model. It looks for melting faces, wrong hands, garbled text, objects that change between frames and bad shadows.
- **Check 4, AI detector:** each frame goes through our server to Sightengine's trained `genai` (AI-generated) and `deepfake` (face swap) models. The score of every frame appears under the film strip, so you can see which part of a video looks AI.
- **Verdict:** a weighted average of the checks that ran (detector 55%, visual 25%, fingerprint 20%), plus rules: a clear AI label sets it to at least 92, and a high deepfake score raises it. 70 or more = Likely AI, 30 or less = Likely real, in between = Unclear.
- **Honest limit:** no tool can prove a video is real or AI-made. Detectors miss new generators and struggle with compressed videos, so Iris shows a likelihood with reasons.

Good point for the viva: free AI services may keep what you send them, so in a real case you would run the model locally or on an approved service, never send evidence to a free API.

---

## 6. Switching AI provider

Iris talks to any OpenAI-compatible API. Change two lines in `.env` and restart:

```
AI_BASE_URL=https://api.groq.com/openai/v1
AI_MODEL=qwen/qwen3.8-27b
```

If Groq retires that model, pick another vision model from https://console.groq.com/docs/vision and put its ID in `AI_MODEL`.

## 7. Putting it online (a real live website on Vercel)

Vercel is free and gives you a link like `https://iris-yourname.vercel.app` that opens on any phone or laptop.

**Option A: from the VS Code terminal (fastest)**

```
npm install -g vercel
vercel
```

- It opens the browser so you can log in (use "Continue with GitHub" or email).
- Answer the questions: **Set up and deploy? → Y**, pick your account, **Link to existing project? → N**, name `iris`, directory `./`, **Modify settings? → N**.
- It gives you a preview link.

Add your Groq key on the server (it is never uploaded from `.env`):

```
vercel env add AI_API_KEY
```

Paste the key, press Enter, and select all three environments (Production, Preview, Development) with Space, then Enter. Then publish the final version:

```
vercel --prod
```

The link it prints is your live website.

For the AI detector, add the Sightengine keys the same way:

```
vercel env add SIGHTENGINE_USER
vercel env add SIGHTENGINE_SECRET
vercel --prod
```

**Option B: from GitHub**

1. Put the `iris` folder in a GitHub repository (the `.gitignore` already keeps `.env` and `node_modules` out).
2. Go to https://vercel.com/new, import the repository. Vercel detects Vite by itself.
3. Before clicking **Deploy**, open **Environment Variables** and add `AI_API_KEY` = your Groq key (and `SIGHTENGINE_USER`, `SIGHTENGINE_SECRET` for the AI detector).
4. Click **Deploy**. Every time you push to GitHub, the site updates.

**Other hosts (Render, Railway):** build command `npm install && npm run build`, start command `npm start`, and add `AI_API_KEY` in the host's settings. `npm start` serves the site and the AI together on one port.

Never upload or share your `.env` file or your key.

## 8. Problems?

| Problem | Fix |
|---|---|
| `npm` is not recognised | Install Node.js, then close and reopen VS Code. |
| "No API key yet" on the AI screen | Check the file is named `.env` (not `.env.txt`), the key is after `AI_API_KEY=`, then restart `npm run dev`. |
| "No API key yet" on the Vercel site | Vercel → your project → Settings → Environment Variables → add `AI_API_KEY`, then Deployments → ⋯ → **Redeploy**. |
| `vercel` is not recognised | Close and reopen the terminal after `npm install -g vercel`. On Windows, if scripts are blocked, run `npx vercel` instead. |
| "The free limit was reached" | Wait a minute. Groq's free plan has per-minute limits. |
| Port 5173 or 8787 already in use | Close the other terminal running Iris, or restart VS Code. |
| The globe is black or missing | Turn on graphics acceleration in Chrome, then reload. |
| A photo has no location | Messaging apps (WhatsApp, Facebook…) remove GPS. Send the original file by USB, email as a file, or Google Drive. |
| HEIC loads slowly | Normal: the browser converts it first. |
| "AI detector off" on the AI video screen | Add `SIGHTENGINE_USER` and `SIGHTENGINE_SECRET` to `.env`, save, press Ctrl + C and run `npm run dev` again. |
| "Sightengine rejected the keys" | Copy the API user and secret again from the Sightengine dashboard (no spaces). |
| "The Sightengine free limit was reached" | The free plan allows 500 operations a day and 2,000 a month. Wait, or run only the visual check by removing the keys. |
| "No frames" on the AI video screen | The browser cannot play that format (often HEVC iPhone videos on older PCs). Use Chrome or Edge, or convert the video to H.264 MP4. Checks 1 and 2 still work. |

## 9. Credits

React Bits (MIT + Commons Clause) · globe.gl and three.js (MIT) · exifr (MIT) · face-api by Vladimir Mandic (MIT) · heic2any (MIT) · d3-geo, topojson (ISC/BSD) · SunCalc (BSD) · hash-wasm (MIT) · AI detector service by Sightengine · Natural Earth borders (public domain) · GeoNames towns (CC BY 4.0) · NASA Earth imagery (public domain) · sample photos from the exif-samples project (CC BY-SA 4.0; two files altered for testing) · fonts: Big Shoulders Display, IBM Plex (OFL).
