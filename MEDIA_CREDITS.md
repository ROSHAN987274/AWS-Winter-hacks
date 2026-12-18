# ResQLink Public Media Credits and Audit Register

All disaster media used on public ResQLink pages is served locally from `public/images/Disasters/` (zero hotlinking). Original files remain untouched; optimised WebP widths (`480w`, `800w`, `1200w`) and the GIF still poster live in `public/images/Disasters/optimised/`.

## Used Public Media

| Path | What it shows | Source | Licence / Owner | Attribution required |
| :--- | :--- | :--- | :--- | :--- |
| `public/images/Disasters/2903.jpg` | Aerial view of flooded river overflowing across town streets | User-supplied asset (`2903.jpg`) | NEEDS CONFIRMATION | Confirm before launch |
| `public/images/Disasters/1.jpg` | Responders in orange gear wading through muddy debris flow and fallen branches | User-supplied asset (`1.jpg`) | NEEDS CONFIRMATION | Confirm before launch |
| `public/images/Disasters/firefighters-response-cc0.jpg` | Firefighters deploying water hoses beside a fire engine during response exercise | Wikimedia Commons (`Preemraff firefighters training in Groto industrial area 1.jpg`, W.carter) | CC0 1.0 Public Domain | No |
| `public/images/Disasters/23442.jpg` | Aerial view of coastal storm rooftop damage and shoreline | User-supplied asset (`23442.jpg`) | NEEDS CONFIRMATION | Confirm before launch |
| `public/images/Disasters/2048223.jpg` | Volunteers distributing bottled drinking water and meal packs from a pickup truck | User-supplied asset (`2048223.jpg`) | NEEDS CONFIRMATION | Confirm before launch |
| `public/images/Disasters/230921.jpg` | Structural collapse rubble beside a damaged multi-storey apartment building | User-supplied asset (`230921.jpg`) | NEEDS CONFIRMATION | Confirm before launch |
| `public/images/Disasters/302394.jpg` | Emergency coordination desk with staff at multi-monitor situation displays | User-supplied asset (`302394.jpg`) | NEEDS CONFIRMATION | Confirm before launch |
| `public/images/Disasters/relief-boat-godl.jpg` | Relief boat carrying residents across a flooded residential street in Chennai (Nov 17, 2015) | Wikimedia Commons (`Army flood relief and rescue operations, in Chennai on November 17, 2015 (3).jpg`) | GODL-India (Government Open Data License - India) | Yes (Government of India / Wikimedia Commons) |
| `public/images/Disasters/cyclone-iss-nasa-pd.jpg` | Orbital view of Cyclone Catarina over coastal ocean waters (March 26, 2004) | Wikimedia Commons / NASA ISS | Public Domain (NASA) | Recommended |
| `public/images/Disasters/ndrf-rescue-ccbysa.jpg` | Rescue crew wearing orange life jackets preparing an inflatable rescue boat in Karnataka | Wikimedia Commons (`NDRF rescue operation in Karnataka.JPG`, Kumarrakajee) | CC BY-SA 3.0 | Yes (Kumarrakajee, CC BY-SA 3.0) |
| `public/images/Disasters/optimised/324.jpeg` | Responders in orange life vests guiding an inflatable raft along a flooded street | User-supplied asset (`324.jpeg`) | NEEDS CONFIRMATION | Confirm before launch |
| `public/images/Disasters/optimised/3242.jpeg` | Vehicles partially submerged along a rain-swollen city avenue | User-supplied asset (`3242.jpeg`) | NEEDS CONFIRMATION | Confirm before launch |
| `public/images/Disasters/optimised/24352.jpeg` | Eroded valley mud banks beside a swollen mountain river | User-supplied asset (`24352.jpeg`) | NEEDS CONFIRMATION | Confirm before launch |
| `public/images/Disasters/optimised/2345.jpeg` | Collapsed concrete bridge overpass ramp resting above greenery | User-supplied asset (`2345.jpeg`) | NEEDS CONFIRMATION | Confirm before launch |
| `public/images/Disasters/optimised/4243.jpeg` | Fractured multi-storey building facade with fallen masonry | User-supplied asset (`4243.jpeg`) | NEEDS CONFIRMATION | Confirm before launch |
| `public/images/Disasters/optimised/2344.jpeg` | Urban lane filled with heavy smoke haze | User-supplied asset (`2344.jpeg`) | NEEDS CONFIRMATION | Confirm before launch |
| `public/images/Disasters/3.gif` (poster: `optimised/flood-river-poster.webp`) | Aerial view of a flooded mountain river overflowing across a riverside road | User-supplied asset (`3.gif`) | NEEDS CONFIRMATION | Confirm before launch |

## Excluded Media (Not Rendered Anywhere, Left on Disk for Manual Removal)

| Path | Why excluded | Action needed |
| :--- | :--- | :--- |
| `public/images/Disasters/2.webp` | Shows an identifiable mud-covered elderly person in visible distress being carried by rescuers | Delete manually when convenient |
| `public/images/Disasters/5.webp` | Shows an injured/covered casualty on a stretcher through rubble crowds | Delete manually when convenient |
| `public/images/Disasters/iskenderun-hatay-turkey-february-7th-260nw-2261440083.webp` | Carries a visible `shutterstock.com • 2261440083` watermark bar without verified commercial licence | Delete manually or replace with unwatermarked licensed media |
| `public/images/Disasters/230824.jpg` | Shows an identifiable patient receiving clinical bed care inside a triage tent | Delete manually if patient release is unavailable |
| `public/images/Disasters/238924.jpg` | Shows a child seated inside an evacuation boat in flooded street water | Delete manually to obey no-children-in-danger rule |
| `public/images/Disasters/optimised/23.jpeg` | Shows an injured child covered in mud/debris on a stretcher | Delete manually to obey no-children-in-danger and no-casualty rules |

## Tooling Note
- `ffmpeg` and `sharp` are not installed on this workstation, so `public/images/Disasters/3.gif` could not be transcoded to MP4/WebM. Python `Pillow 12.3.0` generated optimised `480w`/`800w`/`1200w` WebP variants for every usable photo plus a `46.3 KB` WebP still poster (`flood-river-poster.webp`) and a `565 KB` animated clip (`flood-river-clip.gif`).
