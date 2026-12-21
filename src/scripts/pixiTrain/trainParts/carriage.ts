import * as PIXI from "pixi.js";

import { createTrainWheel } from "./wheel";

export function createTrainCarriage(app: PIXI.Application) {
  const container = new PIXI.Container();

  const containerHeight = 125;
  const containerWidth = 200;
  const containerRadius = 15;
  const edgeHeight = 25;
  const edgeExcess = 20;
  const connectorWidth = 30;
  const connectorHeight = 10;
  const connectorGap = 10;
  const connectorOffsetY = 20;

  const graphics = new PIXI.Graphics()
    // Draw the body
    .roundRect(
      edgeExcess / 2,
      -containerHeight,
      containerWidth,
      containerHeight,
      containerRadius,
    )
    .fill({ color: 0x725f19 })

    // Draw the top edge
    .rect(
      0,
      containerRadius - containerHeight - edgeHeight,
      containerWidth + edgeExcess,
      edgeHeight,
    )
    .fill({ color: 0x52431c })

    // Draw the connectors
    .rect(
      containerWidth + edgeExcess / 2,
      -connectorOffsetY - connectorHeight,
      connectorWidth,
      connectorHeight,
    )
    .rect(
      containerWidth + edgeExcess / 2,
      -connectorOffsetY - connectorHeight * 2 - connectorGap,
      connectorWidth,
      connectorHeight,
    )
    .fill({ color: 0x121212 });

  const wheelRadius = 35;
  const wheelGap = 40;
  const centerX = (containerWidth + edgeExcess) / 2;
  const offsetX = wheelRadius + wheelGap / 2;

  const backWheel = createTrainWheel(wheelRadius);
  const frontWheel = createTrainWheel(wheelRadius);

  backWheel.x = centerX - offsetX;
  frontWheel.x = centerX + offsetX;
  frontWheel.y = backWheel.y = 25;

  container.addChild(graphics, backWheel, frontWheel);

  app.ticker.add((time: PIXI.Ticker) => {
    const dr = time.deltaTime * 0.15;

    backWheel.rotation += dr;
    frontWheel.rotation += dr;
  });

  return container;
}
