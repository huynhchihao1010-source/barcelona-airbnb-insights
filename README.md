# Barcelona Airbnb Insights

An interactive dashboard of **18,838 Barcelona Airbnb listings** (July 2017): where they are, what they cost, who they suit and who runs them. Drag the price range and every number, sentence and chart follows as you move.

![The dashboard showing the whole city](assets/preview.png)

## What you can do

- **Drag the price handles** or **drag across the price chart** to pick a range. The headline figures count up or down to their new values while you drag.
- **Click anything to filter the whole page**: a district on the map, a bar, a bubble, a heatmap cell, a host type or a room type in the legend. Click it again to undo.
- **Every chart keeps its context.** Each one ignores its own filter and highlights what you picked, so you still see how the selection compares with the rest of the city.
- **Read the change, not just the number.** The cards compare the current view with the whole city (for example, “+18 vs city median”).
- **Share a view.** Filters are kept in the address bar, so a copied link opens the same selection.
- **Point at any dot** on the listings map to see that listing’s price, guests and rating.
- Works on a phone, follows your system’s light or dark mode (with a manual switch), and respects “reduce motion”.

![A filtered view in dark mode](assets/preview-filtered.png)

## The story in the data

- **Eixample** holds a third of all listings.
- **Sarrià-Sant Gervasi** earns the best ratings (4.60 among areas with 50+ rated listings).
- **Nou Barris** is the cheapest place to stay per guest.
- **21%** of listings belong to commercial hosts running six or more, and single-listing hosts are rated higher (4.65 against 4.42).
- Couples pay the most per guest (up to 54 a night in the centre); solo travellers and groups pay much less, about 21–33.

## How it is built

A single static page: no build step and no framework.

| File | What it does |
| --- | --- |
| `index.html` | Layout, styles and every chart, drawn with [D3 v7](https://d3js.org). |
| `runtime.js` | A small runtime that loads the data, keeps the filters in the URL, recomputes the summary tables and redraws the charts when a filter or the width changes. |
| `data/listings.json` | The 18,838 cleaned listings in a compact column format (about 1 MB). |
| `data/districts.json` | Simplified outlines of Barcelona’s ten districts. |

Each summary table is recomputed in the browser on every change, which takes about 20–50 ms for the whole dataset. That is what lets the page update while you drag rather than after you let go.

### Run it locally

The page loads its data with `fetch`, so it needs to be served rather than opened as a file:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

### Publish with GitHub Pages

Settings → Pages → Deploy from a branch → `main` / root. The `.nojekyll` file makes GitHub serve the files as they are.

## Data and definitions

- **Listings:** Barcelona Airbnb listings from a survey of July 2017, the MKTG3008 course dataset (file `tomslee_airbnb_barcelona_1477_2017-07-27`). Neighbourhood names were cleaned; ratings count only listings with three or more reviews.
- **District outlines:** Ajuntament de Barcelona open data, simplified for drawing.
- **Price per guest:** nightly price divided by the number of guests the listing takes.
- **Traveller segment:** Solo, a private or shared room for 1–2 guests; Couples, an entire home for 2; Groups, an entire home for 4 or more; Other, everything else.
- **Commercial host:** a host running six or more listings in Barcelona.

A [Tableau Public version](https://public.tableau.com/app/profile/chi.hao.huynh/viz/BarcelonaAirbnbInsights_17957551338870/BarcelonaAirbnbInsights) of the same dashboard is also available.

---

Built by Chi Hao Huynh as a redesign project for MKTG3008.
