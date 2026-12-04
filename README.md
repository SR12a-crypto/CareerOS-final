# Career OS

A career operating system for middle and high school students. Ten questions, a read of the job market, and the five careers that fit you best, counted down from fifth to first, each with a roadmap to year twenty.

**Live site:** https://career-os-cinematic.netlify.app

---

## The problem

Most people choose a career that will last 20 to 30 years when they are 14 to 17, with almost no information about themselves or the job market. Career OS gives a student a structured, honest starting point: what fits them, why, what the market looks like, and what to do this month, at school, in college, and in years 1, 5, 10 and 20.

## What it does

1. **Ten questions.** School stage, subjects that feel easy, how they spend free time, whether they prefer people, ideas, things or data, the problem they care about, risk appetite, how long they will study, where they want to work, their country, and one thing they are proud of.
2. **A profile.** Answers become eight traits: analytical, creative, people, hands-on, outdoors, data, risk appetite and study length.
3. **A market read.** Each career is weighed on demand, exposure to automation and where the jobs are.
4. **Five careers, ranked.** Counted down from No. 5 to No. 1, each with a plain reason tied to the student's own answers.
5. **A roadmap.** Six stages from this month to year twenty, plus three things to start this month, honest downsides, the study route, and nearby careers.

## The experience

The site is built as three real-time three.js scenes.

| Scene | What happens |
| --- | --- |
| **The well** | Fall down a shaft of 144 career screens that play faster as you scroll. Land in a rotunda where one career is pulled off the wall with a glow matched to its image, cycling through all 24 paths. Tap any screen to open it. |
| **The route** | Moon dust clears, Earth rises over the horizon, and a trajectory draws itself to 384,400 km with roadmap milestones from age 14 to year 20. A mission reel shows the six roadmap stages, rendered live from the scene. |
| **The shelf** | After the ten questions, the top five careers appear as disc cases on a turning platter and count down from fifth to first. Opening one rolls the disc out of its sleeve and dives into the full roadmap. |

Also included: answers saved in the browser, retake and delete controls, copy-to-clipboard roadmaps, keyboard support, reduced-motion support, a terms of use, a privacy policy, and a "how the ranking works" page.

## How the ranking works

- **On claude.ai:** answers are sent to Claude, which weighs global and local demand, automation exposure, study routes and costs in the student's country, and returns five careers with roadmaps and rough pay estimates.
- **Everywhere else (Netlify, GitHub Pages):** a built-in scoring model ranks 24 career paths by trait match, the problem the student cares about, the subjects they find easy, and how long they are willing to study. It needs no keys and always works.

Neither mode browses live job listings. Outlooks and pay are general estimates and should be checked against national labour statistics, universities and people working in the field. Career OS is a starting point for a conversation with parents, teachers and counsellors, not an aptitude test or a prediction.

## Tech

- Plain HTML, CSS and JavaScript (ES modules), no build step
- [three.js](https://threejs.org) 0.169 for the 3D scenes, with bloom, film grain, a shader Earth, procedural Moon terrain and physical materials
- [GSAP](https://gsap.com) for the disc and camera animation, [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- Fonts: Instrument Serif, Hanken Grotesk and IBM Plex Mono from Google Fonts
- 48 career images generated with [SD-Turbo](https://huggingface.co/stabilityai/sd-turbo) (Stability AI), in `img/`

## Project structure

```
index.html        page markup, styles, terms, privacy
main.js           scenes, questions, ranking engine, results
img/              48 generated career images (two per career)
netlify.toml      Netlify config (no build, publish the repo root)
.github/workflows/pages.yml   GitHub Pages deploy on push to main
```

## Run locally

The page uses ES modules, so open it through a local server rather than as a file:

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then open http://localhost:3000 (serve) or http://localhost:8000 (Python).

## Deploy

**Netlify:** import this repository, or drag the folder into Netlify. `netlify.toml` already sets no build command and publishes the root. Make sure Site protection is set to "No protection" so visitors do not need a Netlify login.

**GitHub Pages:** in Settings, then Pages, set Source to "GitHub Actions". The workflow in `.github/workflows/pages.yml` publishes the site on every push to `main`. It also runs on demand from the Actions tab.

## Privacy

Career OS asks for no name, email, school or phone number. In local mode answers never leave the browser. In AI mode on claude.ai they are sent to Claude only to write the ranking. The last answers and results are kept in the browser's local storage and can be deleted from the footer at any time. There are no advertising cookies or tracking scripts.

## Limits

- The local model knows 24 career paths; the AI mode can suggest any career.
- The 3D scenes are heavy. Test on the device you will present on; the frame-rate readout in the top right of the landing scene shows how it is coping.
- Results describe general direction, not a forecast for a specific city or year.
