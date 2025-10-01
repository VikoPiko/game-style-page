import {
  Application,
  Assets,
  Container,
  Graphics,
  Sprite,
  Text,
} from "pixi.js";

(async () => {
  const app = new Application();
  await app.init({ background: "#1099bb", resizeTo: window });
  document.body.appendChild(app.canvas);

  const worldSize = {
    x: window.innerWidth,
    y: window.innerHeight,
  };

  const font = await Assets.load({
    src: "Minecraftia-Regular.ttf",
    data: {
      family: "Minecraftia",
    },
  });

  const grid = new Graphics();
  const gridSize = 16;
  for (let x = 0; x < worldSize.x; x += gridSize) {
    grid.moveTo(x, 0).lineTo(x, worldSize.y);
  }
  for (let y = 0; y < worldSize.y; y += gridSize) {
    grid.moveTo(0, y).lineTo(worldSize.x, y);
  }
  grid.stroke({ width: 1, color: 0xaaaaaa });
  // world grid (disabled unless needed)
  // app.stage.addChild(grid);

  // "camera"
  const screenContainer = new Container();
  app.stage.addChild(screenContainer);

  // "world"
  const worldContainer = new Container();
  screenContainer.addChild(worldContainer);
  worldContainer.addChild(grid);

  // player
  const texture = await Assets.load("https://pixijs.com/assets/bunny.png");

  const player = new Sprite({
    texture: texture,
    scale: 1,
    anchor: 0.5,
    x: worldSize.x / 2,
    y: worldSize.y / 2,
  });

  worldContainer.addChild(player);

  // zooming
  let zoom = 1;
  const zoomStep = 0.1;
  let minZoom;
  const maxZoom = 3;

  function updateMinZoom() {
    const screenWidth = app.renderer.width;
    const screenHeight = app.renderer.height;
    minZoom = Math.max(screenWidth / worldSize.x, screenHeight / worldSize.y);
    if (zoom < minZoom) {
      zoom = minZoom;
      screenContainer.scale.set(zoom);
    }
  }
  updateMinZoom();

  function clampViewport() {
    const screenWidth = app.renderer.width;
    const screenHeight = app.renderer.height;

    const scaledWorldWidth = worldSize.x * zoom;
    const scaledWorldHeight = worldSize.y * zoom;

    const minX = screenWidth - scaledWorldWidth;
    const minY = screenHeight - scaledWorldHeight;

    screenContainer.x = Math.min(0, Math.max(minX, screenContainer.x));
    screenContainer.y = Math.min(0, Math.max(minY, screenContainer.y));
  }

  window.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      let initialScale = zoom;

      if (e.deltaY < 0) {
        zoom = Math.min(maxZoom, zoom + zoomStep); // zooming in
      } else {
        zoom = Math.max(minZoom, zoom - zoomStep); // zooming out
      }

      let modifiedScale = zoom;

      const mousePos = {
        x: (e.clientX - screenContainer.x) / initialScale,
        y: (e.clientY - screenContainer.y) / initialScale,
      };

      screenContainer.scale.set(modifiedScale);

      screenContainer.x = e.clientX - mousePos.x * modifiedScale;
      screenContainer.y = e.clientY - mousePos.y * modifiedScale;

      clampViewport();
    },
    { passive: false }
  );

  const keys = {};
  window.addEventListener("keydown", (e) => {
    e.preventDefault();
    keys[e.code] = true;
  });
  window.addEventListener("keyup", (e) => (keys[e.code] = false));

  const speed = 4;

  app.ticker.add(() => {
    let dx = 0;
    let dy = 0;

    if (keys["ArrowRight"]) dx += 1;
    if (keys["ArrowLeft"]) dx -= 1;
    if (keys["ArrowUp"]) dy -= 1;
    if (keys["ArrowDown"]) dy += 1;
    const len = Math.hypot(dx, dy);
    if (len > 0) {
      dx = (dx / len) * speed;
      dy = (dy / len) * speed;
    }
    player.x += dx;
    player.y += dy;
  });

  const playerTextContainer = new Container();
  worldContainer.addChild(playerTextContainer);

  const textBox = new Text({
    text: "Hello there! :)",
    style: {
      fill: 0xffffff,
      fontSize: 16,
      fontFamily: "Minecraftia",
    },
    x: player.x + 15,
    y: player.y - 32,
  });

  const messageBox = new Graphics();
  playerTextContainer.addChild(messageBox);
  playerTextContainer.addChild(textBox);

  function updateSpeechBubble() {
    const padding = 6;
    const boxWidth = textBox.width + padding * 2;
    const boxHeight = textBox.height + padding * 2;

    messageBox.clear();

    messageBox.fill(0xffffff);

    const pointerSize = 8;
    messageBox.fill(0xffffff);
    messageBox.moveTo(boxWidth / 2 - pointerSize, boxHeight);
    messageBox.lineTo(boxWidth / 2 + pointerSize, boxHeight);
    messageBox.lineTo(boxWidth / 2, boxHeight + pointerSize);
    messageBox.closePath();
    messageBox.stroke({ color: 0x000000, width: 2 });
    messageBox.moveTo(boxWidth / 2 - pointerSize, boxHeight);
    messageBox.lineTo(boxWidth / 2, boxHeight + pointerSize);
    messageBox.lineTo(boxWidth / 2 + pointerSize, boxHeight);

    playerTextContainer.x = player.x - boxWidth / 2;
    playerTextContainer.y = player.y - player.height - boxHeight - 10;

    textBox.x = padding;
    textBox.y = padding;
  }

  app.ticker.add(updateSpeechBubble);
})();
