import * as PIXI from "pixi.js";

import { addGround } from "./scenery/ground";
import { addMountains } from "./scenery/mountains";
import { addMoon, addStars } from "./scenery/sky";
import { addTrees } from "./scenery/trees";

export function addEnvironment(app: PIXI.Application) {
  addStars(app);
  addMoon(app);
  addMountains(app);
  addTrees(app);
  addGround(app);
}
