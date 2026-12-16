---
section: carousel
itemLabel: demo
weight: 20
header:
  kicker: Demos
  title: Run the Same Qdrant Queries on a Device or a Cluster
  description: 'Run the filters, hybrid queries, and sync you know from a Qdrant server on robots, wearables, cameras, and field hardware. Each demo runs on real footage: open one, search it, then read the code.'
items:
- title: Edge Mission Control
  text: 'If you build robots, give them a memory that works offline: Qdrant Edge recalls every object the robot has seen.'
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
  text: Search the footage a wearable's camera captured while it stays on the device.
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
  text: 'Give a security team the feeds worth watching: Sentinel scores twelve camera feeds against normal and escalates the ones that differ.'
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
