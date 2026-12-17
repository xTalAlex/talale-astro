import * as PIXI from "pixi.js";

function addStars(app: PIXI.Application) {
  const graphics = new PIXI.Graphics();
  const starCount = 20;
  const starPoints = 5;
  const starInnerRadius = 0;

  for (let i = 0; i < starCount; i++) {
    const x = (i * 0.78695 * app.screen.width) % app.screen.width;
    const y = (i * 0.9382 * app.screen.height) % app.screen.height;
    const radius = 2 + Math.random() * 3;
    const rotation = Math.random() * Math.PI * 2;

    graphics
      .star(x, y, starPoints, radius, starInnerRadius, rotation)
      .fill({ color: 0xdaa520, alpha: radius / 5 });
  }

  app.stage.addChild(graphics);
}

async function addMoon(app: PIXI.Application) {
  const moonSvg = await PIXI.Assets.load({
    src: "/uploads/moon.svg",
    data: {
      parseAsGraphicsContext: true,
    },
  });

  const graphics = new PIXI.Graphics(moonSvg);

  const moonScale =
    app.screen.width < 768 ? 0.25 : Math.min(0.3, app.screen.width / 2000);
  graphics.scale = moonScale;

  const offsetRight =
    app.screen.width < 768 ? app.screen.width * 0.4 : app.screen.width * 0.2;
  graphics.x = app.screen.width - graphics.width * moonScale - offsetRight;
  graphics.y = 20;

  app.stage.addChild(graphics);
}

function addMountains(app: PIXI.Application) {
  const group1 = createMountainGroup(app);
  const group2 = createMountainGroup(app);

  group2.x = app.screen.width;
  app.stage.addChild(group1, group2);

  app.ticker.add((time: PIXI.Ticker) => {
    // Calculate the amount of distance to move the mountain groups per tick.
    const dx = time.deltaTime * 0.5;

    // Move the mountain groups leftwards.
    group1.x -= dx;
    group2.x -= dx;

    // Reposition the mountain groups when they move off screen.
    if (group1.x <= -app.screen.width) {
      group1.x += app.screen.width * 2;
    }
    if (group2.x <= -app.screen.width) {
      group2.x += app.screen.width * 2;
    }
  });
}

function createMountainGroup(app: PIXI.Application) {
  const graphics = new PIXI.Graphics();
  const width = app.screen.width / 2;
  const startY = app.screen.height;
  const startXLeft = 0;
  const startXMiddle = Number(app.screen.width) / 4;
  const startXRight = app.screen.width / 2;
  const heightLeft = app.screen.height / 2;
  const heightMiddle = (app.screen.height * 4) / 5;
  const heightRight = (app.screen.height * 2) / 3;
  const colorLeft = 0xc1c0c2;
  const colorMiddle = 0x7e818f;
  const colorRight = 0x8c919f;

  graphics
    // Draw the middle mountain
    .moveTo(startXMiddle, startY)
    .bezierCurveTo(
      startXMiddle + width / 2,
      startY - heightMiddle,
      startXMiddle + width / 2,
      startY - heightMiddle,
      startXMiddle + width,
      startY,
    )
    .fill({ color: colorMiddle })

    // Draw the left mountain
    .moveTo(startXLeft, startY)
    .bezierCurveTo(
      startXLeft + width / 2,
      startY - heightLeft,
      startXLeft + width / 2,
      startY - heightLeft,
      startXLeft + width,
      startY,
    )
    .fill({ color: colorLeft })

    // Draw the right mountain
    .moveTo(startXRight, startY)
    .bezierCurveTo(
      startXRight + width / 2,
      startY - heightRight,
      startXRight + width / 2,
      startY - heightRight,
      startXRight + width,
      startY,
    )
    .fill({ color: colorRight });

  return graphics;
}

function createTree(width: number, height: number) {
  const trunkWidth = 30;
  const trunkHeight = height / 4;
  const trunkColor = 0x563929;
  const graphics = new PIXI.Graphics()
    .rect(-trunkWidth / 2, -trunkHeight, trunkWidth, trunkHeight)
    .fill({ color: trunkColor });

  const crownHeight = height - trunkHeight;
  const crownLevels = 4;
  const crownLevelHeight = crownHeight / crownLevels;
  const crownWidthIncrement = width / crownLevels;
  const crownColor = 0x264d3d;

  for (let index = 0; index < crownLevels; index++) {
    const y = -trunkHeight - crownLevelHeight * index;
    const levelWidth = width - crownWidthIncrement * index;
    const offset = index < crownLevels - 1 ? crownLevelHeight / 2 : 0;

    graphics
      .moveTo(-levelWidth / 2, y)
      .lineTo(0, y - crownLevelHeight - offset)
      .lineTo(levelWidth / 2, y)
      .fill({ color: crownColor });
  }

  return graphics;
}

function addTrees(app: PIXI.Application) {
  const treeWidth = 200;
  const y = app.screen.height - 20;
  const spacing = 15;
  const count = app.screen.width / (treeWidth + spacing) + 1;
  const trees: PIXI.Graphics[] = [];

  for (let index = 0; index < count; index++) {
    const treeHeight = 225 + Math.random() * 50;
    const tree = createTree(treeWidth, treeHeight);

    //tree.x = index * (treeWidth + spacing);
    tree.x = index * (treeWidth + Math.random() * 50);
    tree.y = y;

    app.stage.addChild(tree);
    trees.push(tree);
  }

  app.ticker.add((time: PIXI.Ticker) => {
    const dx = time.deltaTime * 2;

    for (const tree of trees) {
      tree.x -= dx;

      if (tree.x <= -(treeWidth / 2 + spacing)) {
        tree.x += count * (treeWidth + spacing) + spacing * 3;
      }
    }
  });
}

function addGround(app: PIXI.Application) {
  const width = app.screen.width;
  const groundHeight = 20;
  const groundY = app.screen.height;
  const ground = new PIXI.Graphics()
    .rect(0, groundY - groundHeight, width, groundHeight)
    .fill({ color: 0xdddddd });

  app.stage.addChild(ground);

  const trackHeight = 15;
  const plankWidth = 50;
  const plankHeight = trackHeight / 2;
  const plankGap = 20;
  const plankCount = width / (plankWidth + plankGap) + 1;
  const plankY = groundY - groundHeight;
  const planks: PIXI.Graphics[] = [];

  for (let index = 0; index < plankCount; index++) {
    const plank = new PIXI.Graphics()
      .rect(0, plankY - plankHeight, plankWidth, plankHeight)
      .fill({ color: 0x241811 });

    plank.x = index * (plankWidth + plankGap);
    app.stage.addChild(plank);
    planks.push(plank);
  }

  app.ticker.add((time: PIXI.Ticker) => {
    const dx = time.deltaTime * 6;

    for (const plank of planks) {
      plank.x -= dx;

      if (plank.x <= -(plankWidth + plankGap)) {
        plank.x += plankCount * (plankWidth + plankGap) + plankGap * 1.5;
      }
    }
  });

  const railHeight = trackHeight / 2;
  const railY = plankY - plankHeight;
  const rail = new PIXI.Graphics()
    .rect(0, railY - railHeight, width, railHeight)
    .fill({ color: 0x5c5c5c });

  app.stage.addChild(rail);
}

export function addEnvironment(app: PIXI.Application) {
  addStars(app);
  addMoon(app);
  addMountains(app);
  addTrees(app);
  addGround(app);
}
