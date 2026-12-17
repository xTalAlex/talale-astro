export type Point = {
  x: number;
  y: number;
};

export type Firework = {
  dead: boolean;
  offsprings: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  shade: number;
  history: Point[];
  colors: string[];
  color?: string;
  madeChildren: boolean;
};

export type Scene = {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  spawnA: number;
  spawnB: number;
  spawnC: number;
  spawnD: number;
  fireworks: Firework[];
  counter: number;
};

const PI2 = Math.PI * 2;

const random = (min: number, max: number) =>
  (Math.random() * (max - min + 1) + min) | 0;

export const resizeScene = (scene: Scene, width: number, height: number) => {
  scene.canvas.width = width;
  scene.width = width;

  const center = (width / 2) | 0;
  scene.spawnA = (center - center / 4) | 0;
  scene.spawnB = (center + center / 4) | 0;

  scene.canvas.height = height;
  scene.height = height;
  scene.spawnC = height * 0.1;
  scene.spawnD = height * 0.5;
};

export const createScene = (
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): Scene => {
  const scene: Scene = {
    canvas,
    ctx,
    width: 0,
    height: 0,
    spawnA: 0,
    spawnB: 0,
    spawnC: 0,
    spawnD: 0,
    fireworks: [],
    counter: 0,
  };

  resizeScene(scene, width, height);
  return scene;
};

export const createFirework = (
  x: number,
  y: number,
  targetX: number,
  targetY: number,
  shade: number,
  offsprings: number,
): Firework => {
  const colors: string[] = [];
  let color: string | undefined;

  if (offsprings) {
    for (let i = 0; i < 21; i++) {
      colors.push(`hsl(${shade},100%,${i}%)`);
    }
  } else {
    color = `hsl(${shade},100%,50%)`;
  }

  return {
    dead: false,
    offsprings,
    x,
    y,
    targetX,
    targetY,
    shade,
    history: [],
    colors,
    color,
    madeChildren: false,
  };
};

export const burst = (scene: Scene, x: number, y: number) => {
  const count = random(3, 5);

  for (let i = 0; i < count; i++) {
    scene.fireworks.push(
      createFirework(
        random(scene.spawnA, scene.spawnB),
        scene.height,
        x,
        y,
        random(0, 260),
        random(30, 110),
      ),
    );
  }

  scene.counter = -1;
};

export const updateFirework = (
  firework: Firework,
  delta: number,
  ctx: CanvasRenderingContext2D,
): Firework[] => {
  const children: Firework[] = [];

  if (!firework.dead) {
    const xDiff = firework.targetX - firework.x;
    const yDiff = firework.targetY - firework.y;

    if (Math.abs(xDiff) > 3 || Math.abs(yDiff) > 3) {
      firework.x += xDiff * 2 * delta;
      firework.y += yDiff * 2 * delta;

      firework.history.push({
        x: firework.x,
        y: firework.y,
      });

      if (firework.history.length > 20) firework.history.shift();
    } else {
      if (firework.offsprings && !firework.madeChildren) {
        const babies = firework.offsprings / 2;

        for (let i = 0; i < babies; i++) {
          const targetX =
            (firework.x + firework.offsprings * Math.cos((PI2 * i) / babies)) |
            0;
          const targetY =
            (firework.y + firework.offsprings * Math.sin((PI2 * i) / babies)) |
            0;

          children.push(
            createFirework(
              firework.x,
              firework.y,
              targetX,
              targetY,
              firework.shade,
              0,
            ),
          );
        }
      }

      firework.madeChildren = true;
      firework.history.shift();
    }

    if (firework.history.length === 0) {
      firework.dead = true;
    } else if (firework.offsprings) {
      for (let i = 0; firework.history.length > i; i++) {
        const point = firework.history[i];
        ctx.fillStyle = firework.colors[i];
        ctx.fillRect(point.x - 1, point.y - 1, 2, 2);
      }
    } else {
      ctx.fillStyle = firework.color!;
      ctx.fillRect(firework.x - 1, firework.y - 1, 2, 2);
    }
  }

  return children;
};

export const updateScene = (scene: Scene, delta: number) => {
  const { ctx } = scene;

  ctx.globalCompositeOperation = "hard-light";
  ctx.fillStyle = `rgba(20,20,20,${7 * delta})`;
  ctx.fillRect(0, 0, scene.width, scene.height);

  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < scene.fireworks.length; i++) {
    const children = updateFirework(scene.fireworks[i], delta, ctx);
    if (children.length) scene.fireworks.push(...children);
  }

  scene.counter += delta * 3;
  if (scene.counter >= 1) {
    scene.fireworks.push(
      createFirework(
        random(scene.spawnA, scene.spawnB),
        scene.height,
        random(0, scene.width),
        random(scene.spawnC, scene.spawnD),
        random(0, 360),
        random(30, 110),
      ),
    );
    scene.counter = 0;
  }

  if (scene.fireworks.length > 1000) {
    scene.fireworks = scene.fireworks.filter((firework) => !firework.dead);
  }
};
