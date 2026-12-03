---
section: feature-grid
weight: 20
columns: 2
appearance: cards
marker: none
header:
  kicker: Demos
  title: Same Qdrant, Device Or Cluster
  description: 'The filters, hybrid queries and sync you run on a Qdrant server, running on robots, wearables, cameras and field hardware. Four applications on real footage: open one, search it, then read the code.'
items:
- title: Edge Mission Control
  text: If you build robots, their memory can't depend on the Wi-Fi, so Qdrant Edge recalls every object seen, offline.
  tag: Runs in the browser
  links:
  - label: Live Demo
    href: https://qdrant-edge-mission-control.vercel.app/
  - label: GitHub
    href: https://github.com/qdrant-labs/edge-mission-control
  - label: Read the Post
    href: "/blog/qdrant-edge-on-device-vector-search/"
  cover:
    name: diagram
    diagram: edge-mission-control
    width: full
    aspect: 16 / 9
    label: A robot's camera detects objects in a room and stores each one in its on-device memory, offline, then recalls one by searching that memory.
- title: Smart Glasses
  text: Wearable makers need to search what the camera saw without footage leaving the device.
  tag: Runs in the browser
  links:
  - label: Live Demo
    href: https://smart-glasses-edge.vercel.app/
  - label: GitHub
    href: https://github.com/qdrant/qdrant-edge-demo
  cover:
    name: diagram
    diagram: edge-smart-glasses
    width: full
    aspect: 16 / 9
    label: Smart glasses walk down a store aisle; frames are stored in an Edge Shard on the device and searched there, so no footage leaves the device.
- title: Sentinel
  text: Security teams can't watch every camera. Sentinel scores twelve feeds against normal and escalates the rest.
  tag: Runs in the browser
  links:
  - label: Live Demo
    href: https://sentinel-edge-demo.vercel.app/
  - label: GitHub
    href: https://github.com/qdrant/video-anomaly-edge
  - label: Three-Part Tutorial
    href: "/documentation/tutorials-build-essentials/video-anomaly-edge-part-1/"
  cover:
    name: diagram
    diagram: edge-sentinel
    width: full
    aspect: 16 / 9
    label: Twelve camera feeds are scored against normal; the feeds past normal are escalated into a queue, highest first.
- title: Edge Visual Search
  text: If you run devices in the field, you need answers on site and the record at headquarters. Qdrant Edge syncs both.
  tag: Runs in the browser
  links:
  - label: Live Demo
    href: https://edge-visual-search.vercel.app/
  - label: GitHub
    href: https://github.com/qdrant-labs/devrel-projects/tree/main/qdrant-edge-nextjs
  cover:
    name: diagram
    diagram: edge-visual-search
    width: full
    aspect: 16 / 9
    label: An aerial camera feed is indexed on site, where a search returns matching frames, and every frame is synced to headquarters.
---
