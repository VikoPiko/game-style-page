import { BitmapText, Container, Graphics } from "pixi.js";

export const ButtonElement = (
  x,
  y,
  content,
  color = 0xffffff,
  w = 100,
  h = 50
) => {
  const elementContainer = new Container();

  // Position the container
  elementContainer.x = x;
  elementContainer.y = y;

  // Draw the button rectangle at (0,0) inside the container
  const buttonBox = new Graphics();
  buttonBox.beginFill(color);
  buttonBox.lineStyle(2, 0x000000); // border
  buttonBox.drawRect(0, 0, w, h);
  buttonBox.endFill();

  elementContainer.addChild(buttonBox);

  // Add text centered
  const text = new BitmapText(content, {
    fontName: "Minecraftia",
    fontSize: 16,
  });
  // center text in button
  text.x = w / 2 - text.width / 2;
  text.y = h / 2 - text.height / 2;
  elementContainer.addChild(text);

  return elementContainer;
};
