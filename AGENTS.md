# Itinerary Tracker

This is a simple Progressive Web App (PWA) to track a travel itinerary.

It is a minimal PWA implementation intended to be used on a mobile device.

Any source files are be put into `src/`. Any reusable script files shall be put into `scripts/`.

## Itinerary input format

The main input for building the app is @itinerary.yaml which the agent reads and then transforms into the PWA UI.

The file format is:

```yaml
description: |
  "Description of the route and the trip in general; this is to give the agent context for eg. identifying location names and transportation options between them."
destinations:
  - Destination 1:
      - dates: "Dates spent in and around the destination (Date range in any format)"
      - sights: "List of places to see around this destination"
      - travel-preference: "preferred (or already selected, if so stated) mode of transport"
```

### Correcting location names

While building the app, the agent shall fetch correct written form for location names; however, favor western alphabet versions. However, apply any diacritics (or diacritical marks) to the letters; for example, Vietnamese names use western alphabet but with diacritics.

Use English names on cities and sights.

Correct any typos.

### Travel options

Travel options may include trains, buses, flights and similar modes of public transport. Never include or suggest taxis or rental cars unless specified so in @itinerary.yaml.

When planning travel between destinations, find 1-3 best options and list them in the UI. If **travel-preference** for the leg (this always refers to the travel leg from the destination where **travel-preference** is defined to the next destination) is defined, always respect it.

Always use the official transportation company's ticketing website for schedules and ticket prices. If no official website is to be found for a region, find out respectable alternatives. Also find out which sites are scam sites and avoid them.

Store prices in local / original currency in the app for runtime conversion.

## User Interface

When the app is built, the agent retrieves all the required information online and builds this UI as a sort of a static web page; the app will not do this at runtime.

The UI is basically a vertical list that displays all the destinations on the itinerary. Between destinations it displays travel options and a vertical line (travel options to the right of the line).

The background color is white and main text color is black (gray in parts). Sight names should have a blueish tint.

**Specifics about the UI:**

- Destinations shall be clickable and upon clicking (tapping), display weather / time information about the destination using nicely laid out weather data (images of sun, clouds, rain, thunderstorms etc.). This is done at runtime and cached in the app's local storage for faster access (show cached data while fetching new version of data).
- Sights shall be clickable (tappable) and open corresponding Google Maps location upon doing so.
- Travel options will include transit times (and duration in parenthesis) and train/bus/flight number as well as the ticket price (in Euros, €). Travel options shall be clickable and toggle expanding the row into larger information row with a link to the corresponding web URL for the travel option. The expanse and collapse must be animated. Always open the English version of the page; try to open the correct page / query for the selected travel option.

## Currency conversion

Store a default conversion rate (build-time snapshot) with the app. Fetch up-to-date rates when running the app.
