const releaseDate = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;

export const catalog = [
  {
    id: "game-1",
    name: "Game One",
    imgSrc: "https://example.com/game-1-thumb.jpg",
    releaseDate,
  },
  {
    id: "game-2",
    name: "Game Two",
    imgSrc: "https://example.com/game-2-thumb.jpg",
    releaseDate,
  },
];
