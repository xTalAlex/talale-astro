import * as PIXI from "pixi.js";

export function addStars(app: PIXI.Application) {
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

export async function addMoon(app: PIXI.Application) {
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
