import * as PIXI from "pixi.js";

export function createTrainWheel(radius: number) {
  const strokeThickness = radius / 3;
  const innerRadius = radius - strokeThickness;

  return (
    new PIXI.Graphics()
      .circle(0, 0, radius)
      // Draw the wheel
      .fill({ color: 0x848484 })
      // Draw the tyre
      .stroke({ color: 0x121212, width: strokeThickness, alignment: 1 })
      // Draw the spokes
      .rect(
        -strokeThickness / 2,
        -innerRadius,
        strokeThickness,
        innerRadius * 2,
      )
      .rect(
        -innerRadius,
        -strokeThickness / 2,
        innerRadius * 2,
        strokeThickness,
      )
      .fill({ color: 0x4f4f4f })
  );
}
