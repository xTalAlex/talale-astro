import * as PIXI from "pixi.js";

import { createTrainCarriage } from "./trainParts/carriage";
import { createTrainHead } from "./trainParts/head";

export function addTrain(app: PIXI.Application, container: PIXI.Container) {
  const head = createTrainHead(app);
  const carriage = createTrainCarriage(app);

  carriage.x = -carriage.width;

  container.addChild(head, carriage);
  app.stage.addChild(container);

  const scale = 0.75;
  container.scale.set(scale);

  // Position the train, taking into account the variety of screen width.
  // To keep the train as the main focus, the train is offset slightly to the left of the screen center.
  container.x = app.screen.width / 2 - head.width / 2;
  container.y = app.screen.height - 35 - 55 * scale;

  let elapsed = 0;
  const shakeDistance = 3;
  const baseY = app.screen.height - 35 - 55 * scale;
  const speed = 0.5;

  container.y = baseY;

  app.ticker.add((time: PIXI.Ticker) => {
    elapsed += time.deltaTime;
    const offset =
      (Math.sin(elapsed * 0.5 * speed) * 0.5 + 0.5) * shakeDistance;

    container.y = baseY + offset;
  });
}
