import {
  Application,
  Assets,
  Container,
  Graphics,
  Sprite,
  Text,
} from "pixi.js";
import { ButtonElement } from "./test";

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

  function f(x, y, t, horizontal = false) {
    if (currentFunction === "sine") {
      const frequency = 0.02 + paramX * 0.001;
      const amplitude = paramY * 2;
      return Math.sin((horizontal ? x : y) * frequency + t * 0.05) * amplitude;
    }

    if (currentFunction === "bell") {
      const mean = worldSize.x / 2;
      const sigma = 100 + paramX * 10;
      const scale = 200 + paramY * 10;
      const offset = horizontal ? x : y;
      const exponent = -((offset - mean) ** 2) / (2 * sigma ** 2);
      return Math.exp(exponent) * scale - scale / 2;
    }

    if (currentFunction === "wave2D") {
      const freq = 0.01 + paramX * 0.002;
      const amp = paramY * 4;
      return Math.sin(x * freq + y * freq + t * 0.05) * amp;
    }

    return 0; // default flat grid
  }

  const functionSelect = document.getElementById("functionSelect");
  let currentFunction = functionSelect.value;
  functionSelect.addEventListener("change", (e) => {
    currentFunction = e.target.value;
    drawGrid();
  });

  const slider = document.getElementById("slider");
  // console.log(slider.value);

  const sliderX = document.getElementById("sliderX");
  const sliderY = document.getElementById("sliderY");

  let paramX = parseFloat(sliderX.value);
  let paramY = parseFloat(sliderY.value);

  const grid = new Graphics();
  let gridSize = parseInt(slider.value) || 16;

  let lastParams = {
    gridSize: null,
    paramX: null,
    paramY: null,
    currentFunction: null,
    animated: null,
  };

  // Add the animated checkbox
  const animatedCheckbox = document.getElementById("animatedCheckbox");
  let animated = animatedCheckbox.checked;
  animatedCheckbox.addEventListener("change", (e) => {
    animated = e.target.checked;
  });

  // Modify drawGrid to use cached params
  const drawGrid = (time = 0, force = false) => {
    const paramsChanged =
      force ||
      gridSize !== lastParams.gridSize ||
      paramX !== lastParams.paramX ||
      paramY !== lastParams.paramY ||
      currentFunction !== lastParams.currentFunction;

    if (!paramsChanged && !animated) return; // No change, no redraw

    // Save current state
    lastParams = {
      gridSize,
      paramX,
      paramY,
      currentFunction,
      animated,
    };

    grid.clear();

    // vertical lines
    for (let x = 0; x < worldSize.x; x += gridSize) {
      grid.moveTo(x, 0);
      for (let y = 0; y < worldSize.y; y += 5) {
        const offsetX = f(x, y, time);
        grid.lineTo(x + offsetX, y);
      }
    }

    // horizontal lines
    for (let y = 0; y < worldSize.y; y += gridSize) {
      grid.moveTo(0, y);
      for (let x = 0; x < worldSize.x; x += 5) {
        const offsetY = f(x, y, time, true);
        grid.lineTo(x, y + offsetY);
      }
    }

    grid.stroke({ width: 1, color: 0xaaaaaa });
  };

  // Update slider events to trigger forced redraws
  slider.addEventListener("input", (event) => {
    gridSize = parseInt(event.target.value);
    drawGrid(0, true);
  });

  sliderX.addEventListener("input", (e) => {
    paramX = parseFloat(e.target.value);
    drawGrid(0, true);
  });

  sliderY.addEventListener("input", (e) => {
    paramY = parseFloat(e.target.value);
    drawGrid(0, true);
  });

  functionSelect.addEventListener("change", (e) => {
    currentFunction = e.target.value;
    drawGrid(0, true);
  });

  let time = 0;
  app.ticker.add(() => {
    if (animated) {
      time += 0.1;
      drawGrid(time);
    }
  });

  //custom gaussian bell curve
  // const drawGrid = () => {
  //   grid.clear();
  //   grid.lineStyle(2, 0x00ff00);

  //   const mean = worldSize.x / 2;
  //   const sigma = 100;
  //   const scale = 1000;

  // world grid (disabled unless needed)
  // app.stage.addChild(grid);

  // "camera"
  const screenContainer = new Container();
  app.stage.addChild(screenContainer);

  // "world"
  const worldContainer = new Container();
  screenContainer.addChild(worldContainer);

  worldContainer.addChild(grid);
  drawGrid(0, true);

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

  //TEST
  const newElement = ButtonElement(screenContainer.x / 2, 800, "TEST", 100, 50);
  screenContainer.addChild(newElement);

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
