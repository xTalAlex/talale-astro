import * as PIXI from "pixi.js";

import { addEnvironment } from "./pixiTrain/environment";
import { addSmokes } from "./pixiTrain/smokes";
import { addTrain } from "./pixiTrain/train";

const app = new PIXI.Application();

const trainContainer = new PIXI.Container();

(async () => {
  const container = document.getElementById("train") as HTMLElement;
  const width = container.clientWidth;
  const height = container.clientHeight;

  await app.init({
    background: "#021f4b",
    width: width,
    height: height,
  });

  container.replaceChildren(app.canvas);

  app.canvas.style.width = "100%";
  app.canvas.style.height = "auto";
  app.canvas.style.display = "block";

  addEnvironment(app);
  addTrain(app, trainContainer);
  addSmokes(app, trainContainer);
})();
