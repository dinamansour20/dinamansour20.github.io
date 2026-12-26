# Dina Mansour | Portfolio

My portfolio site, which you can browse with hand gestures.

**Live site:** https://dinamansour20.github.io

## Gestures
| Gesture | Action |
|---|---|
| 👍 Thumbs up | Scroll up |
| 👎 Thumbs down | Scroll down |
| ✌️ Peace sign | Next page |
| ☝️ Point up | Previous page |
| ✋ Open palm | Home |

Gestures work while the camera is on. The menu always works.

## How it works
1. MediaPipe's pre-trained gesture recognizer finds 21 points on your hand in each camera frame and names the gesture.
2. The site accepts a gesture only when its confidence score is above 0.6.
3. You hold the gesture for 0.7 seconds before it acts, which prevents accidental clicks. Scrolling repeats while held.
4. Video is processed in your browser and is not uploaded.

## Features
- Draggable camera bar with gesture reminders
- Plain-language messages for camera and network errors
- Layouts for phones, tablets and laptops

## Files
| File | Contents |
|---|---|
| `index.html` | Page content |
| `style.css` | Colors and layout |
| `script.js` | Navigation, gesture control and animations |
| `404.html` | Page shown for broken links |

## Run it locally
    python3 -m http.server 8000
Then open http://localhost:8000 in Chrome and allow the camera.
On Windows, use `py -m http.server 8000`.

![Webpage portfolio screenshot](<Dina Mansour's Portfolio.png>)