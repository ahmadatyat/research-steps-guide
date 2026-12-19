# Approved tab drafts (2026-12-18)

Made in HQ, approved by Ahmad on 2026-12-18. Work orders 09 to 15 build
from these. Each folder is a Design canvas export: `Main.dc.html` holds
the page and its logic; the other `*.dc.html` files show it at one size
or in one opened state; `canvas.json` lists the frames. Open
`Main.dc.html` in a browser to read the layout, sizes, words and motion.
Take the layout, words, sizes and behaviour. Do NOT paste the draft code
into the site: rebuild it in the site's own components.

All numbers, names, prices, scores and dates in the drafts are sample
data unless the order says they are real.

| Folder | Page | Order | Live canvas (HQ only) |
|---|---|---|---|
| questions-flashcards | Questions and Flashcards entry pages | 09 | https://claude.ai/artifact/QfWmfJ7Xic26yknzeN64yG |
| library | Library | 10 | https://claude.ai/artifact/DCMYMg59M9XkmfU3VVBRfj |
| calendar | Calendar | 11 | https://claude.ai/artifact/FkKxRXNjpDsbkNo5cUCHm1 |
| bookshelf | Bookshelf | 12 | https://claude.ai/artifact/SXYL96cnobYSWH9AX1d8A5 |
| team | Team | 13 | https://claude.ai/artifact/MKVPYH8cFbM9SDCUwe8pFs |
| fa-book | FA Book (two layouts) | 14 | https://claude.ai/artifact/HwWjN5zf2XZk9yUxYQApa1 |
| home | Home (approved-landscape is exact; draft-a / draft-c hold the other sizes) | 15 | https://claude.ai/artifact/CQKtTSXaQT1gZbq8SiHA9S |

## Rules for every tab order (Ahmad, 2026-12-18)
1. Page content only. The sidebar, the phone bar and the top bar (its
   buttons, the focus timer) belong to order 07. Do not change, move,
   add or remove anything in them. The drafts show an older copy of the
   shell for context only; where it differs from what order 07 built,
   order 07 wins.
2. Never show the original source tasks: the original posts, their
   links, or "From the original task" extras (B&B, Sketchy, Pathoma as
   original-task links). The site's own tasks are what students see.
3. No 1st / 2nd / 3rd read buttons or switch on these pages. The plan
   decides the read; changing it lives in Settings.
4. Search, where a page has it, sits at the top of the page's main view
   and never inside an opened item.
5. Wide screens (iPad landscape, 1180px and up, and computers) may use a
   side index with the chosen item open beside it. Tall screens (iPad
   portrait, phones) use tiles. Opening a task or person uses a bottom
   sheet that drags or flicks down to close.
6. Shared pieces, the same on every page: the 26px done tick in a 44px
   tap area, the progress bar under each item, the row details (parts
   line, state pill, time), the dark main button, the "Today's
   assignment" card.
7. Words: "task" or "today's assignment", never "step". One main action
   visible without scrolling. Taps over typing. Every tap target 44px
   or more. Nothing depends on hover.
8. Keep every feature the page has today unless the order says it goes.
9. The site is English and Arabic. Every new word goes through the
   site's existing translation (`t(...)`), and the page must work right
   to left. The drafts are English only.
10. Colours are decided later. Use the site's current tokens; do not add
   new colour values beyond what the page needs to work.
