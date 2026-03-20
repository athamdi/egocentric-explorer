# Egocentric-100K Explorer

## Project
Public web app making the Build AI Egocentric-100K dataset (HuggingFace: builddotai/Egocentric-100K) accessible to robotics researchers. Built to impress Eddy Xu, founder of Build AI — 18 year old Columbia dropout, $22M raised, building the world's largest egocentric factory dataset.

## Stack
React + Vite, Tailwind (CDN), Recharts, Lucide React. No backend. All data hardcoded from known dataset metadata.

## Goal
Researcher understands the dataset in under 2 minutes. One-click Python snippet. One-click BibTeX citation. Benchmark comparison showing Build AI beats Ego4D and EPIC-KITCHENS.

## gstack
Use /browse from gstack for all web browsing. Never use mcp__claude-in-chrome__* tools.
Available skills: /office-hours, /plan-ceo-review, /plan-eng-review, /plan-design-review, /design-consultation, /review, /ship, /browse, /qa, /qa-only, /design-review, /retro, /investigate, /document-release, /careful, /freeze, /guard, /unfreeze, /gstack-upgrade

## Dataset facts (hardcoded)
- 100,000 hours of footage
- 10,800,000,000 frames
- 14,228 workers
- Factory structure: factory001/worker001/part000.tar
- Metadata fields: factory_id, worker_id, video_index, duration_sec, width, height, fps, size_bytes, codec
- Camera: fisheye, OpenCV Kannala-Brandt equidistant model
- License: Apache 2.0
- HuggingFace: https://huggingface.co/datasets/builddotai/Egocentric-100K
