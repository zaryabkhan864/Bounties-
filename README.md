<div align="center">
  <h1>DAOHelper Bounties</h1>
  <p>A Kanban board for DAO bounties. Drag tasks from <i>Open</i> to <i>In progress</i>, <i>Under review</i> and <i>Rewarded</i>, and watch the reward totals update.</p>
  <p><a href="https://daohelper-bounties.netlify.app"><b>Live demo</b></a></p>
  <p>
    <img alt="React" src="https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=black" />
    <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES2022-f7df1e?logo=javascript&logoColor=black" />
    <img alt="CSS" src="https://img.shields.io/badge/CSS-hand_written-264de4?logo=css3" />
    <img alt="Netlify" src="https://img.shields.io/badge/deployed_on-Netlify-00c7b7?logo=netlify&logoColor=white" />
  </p>
</div>

![Bounties board](docs/board.jpg)

## Features

- **Drag and drop** between columns and within a column, with a dashed placeholder that shows exactly where the card will land.
- **Works without a mouse**: every card has ‹ › buttons, so the board also works on phones and with a keyboard.
- **Live totals**: each column shows its card count and the total reward.
- **Add bounties** from the Open column.
- **Saved in the browser** with `localStorage`, plus a *Reset board* button.

## How the drag and drop works

The first version moved DOM nodes by hand (`appendChild`). Cards could land inside headers or other cards and kept the wrong column colour. This version keeps the board in React state:

1. `dragStart` stores the card id.
2. `dragOver` works out the drop index from the mouse position against the middle of each card and shows a placeholder there.
3. `drop` moves the card in state, and React re-renders it with the new column's colour.

![Dragging a card](docs/dragging.jpg)

<p align="center"><img src="docs/mobile.jpg" width="300" alt="Mobile view" /></p>

## Run locally

```bash
git clone https://github.com/zaryabkhan864/Bounties-.git
cd Bounties-
npm install
npm start          # http://localhost:3000
```

---

Built by [Muhammad Zaryab Khan](https://github.com/zaryabkhan864).
