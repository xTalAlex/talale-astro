import * as PIXI from "pixi.js";

type SmokeGroup = PIXI.Graphics & { tick: number };

export function addSmokes(
  app: PIXI.Application,
  trainContainer: PIXI.Container,
) {
  const groupCount = 5;
  const particleCount = 7;
  const groups: SmokeGroup[] = [];
  const baseX = trainContainer.x + 170;
  const baseY = trainContainer.y - 120;

  for (let index = 0; index < groupCount; index++) {
    const smokeGroup = new PIXI.Graphics() as SmokeGroup;

    for (let i = 0; i < particleCount; i++) {
      const radius = 20 + Math.random() * 20;
      const x = (Math.random() * 2 - 1) * 40;
      const y = (Math.random() * 2 - 1) * 40;

      smokeGroup.circle(x, y, radius);
    }

    smokeGroup.fill({ color: 0xc9c9c9, alpha: 0.5 });

    smokeGroup.x = baseX;
    smokeGroup.y = baseY;
    smokeGroup.tick = index * (1 / groupCount);

    app.stage.addChild(smokeGroup);
    groups.push(smokeGroup);
  }

  app.ticker.add((time: PIXI.Ticker) => {
    const dt = time.deltaTime * 0.01;

    for (const group of groups) {
      group.tick = (group.tick + dt) % 1;
      group.x = baseX - Math.pow(group.tick, 2) * 400;
      group.y = baseY - group.tick * 200;
      group.scale.set(Math.pow(group.tick, 0.75));
    }
  });
}
