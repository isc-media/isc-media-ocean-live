# Production source inventory

Verified December 14, 2026.

| Vessel | Organization | Public source | Provider | Availability | Embed | Discovery | Limitation |
|---|---|---|---|---|---|---|---|
| RSV Nuyina | Australian Antarctic Program | Forward and aft rolling camera videos | HTML5 MP4 | Near-live | Yes | HTTP metadata | Time-lapse rather than continuous broadcast |
| R/V Falkor (too) | Schmidt Ocean Institute | ROV SuBastian | YouTube | Scheduled | Yes | YouTube API and cruise schedule | Broadcasts during selected ROV dives |
| E/V Nautilus | Ocean Exploration Trust | Nautilus Live | YouTube | Offline | Yes | YouTube API and expedition schedule | Seasonal |
| NOAA Ship Okeanos Explorer | NOAA Ocean Exploration | Public expedition feeds | YouTube | Offline | Yes | YouTube API and NOAA status page | Up to three feeds require active video IDs |
| D/V Chikyu | JAMSTEC | Chikyu live events | YouTube | Ended | Yes | YouTube API and event pages | Occasional events rather than continuous feed |
| RV Investigator | CSIRO Marine National Facility | 24/7 ship camera | Official page | Unavailable | No | Official page text | Direct media endpoint is not published |
| RRS Sir David Attenborough | British Antarctic Survey | Ship webcam | JPEG | Stale | Yes | HTTP metadata | Periodic still image |
| RV Polarstern | Alfred Wegener Institute | Panomax 180° camera | JPEG | Seasonal camera offline | Yes | HTTP metadata | Periodic panorama and seasonal availability |

## Official references

- RSV Nuyina — https://www.antarctica.gov.au/antarctic-operations/webcams/rsv-nuyina/
- R/V Falkor (too) — https://schmidtocean.org/technology/live-from-rv-falkor/
- E/V Nautilus — https://nautiluslive.org/
- NOAA Ship Okeanos Explorer — https://oceanexplorer.noaa.gov/livestreams/
- D/V Chikyu — https://www.jamstec.go.jp/j/pr/events/20261205/
- RV Investigator — https://www.csiro.au/en/about/facilities-collections/mnf/research-vessel-equipment-data/rv-investigator
- RRS Sir David Attenborough — https://www.bas.ac.uk/polar-operations/sites-and-facilities/facility/rrs-sir-david-attenborough/
- RV Polarstern — https://www.awi.de/en/fleet-stations/research-vessel-and-cutter/research-vessel-and-icebreaker-polarstern.html

The separate candidate inventory is maintained in `data/candidates.json` and contains twenty-four investigated vessels that did not meet production admission requirements.
