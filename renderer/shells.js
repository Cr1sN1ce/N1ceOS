(() => {
  const shells = [
    { id: "classic", name: "N1ceOS", summary: "Original glass desktop", accent: "#6c8cff", wallpaper: "linear-gradient(135deg,#1a1b3a,#3b2a6b 50%,#12304f)" },
    { id: "chocolate", name: "Chocolate OS", summary: "Cocoa, caramel and a chocolate-bar dock", dock: "right", accent: "#a75834", wallpaper: "radial-gradient(ellipse at 24% 22%,#966041 0%,transparent 48%), repeating-linear-gradient(90deg,#4a2b23 0 78px,#3b201b 79px 84px,#583328 85px 87px)" },
    { id: "modern", name: "N1ceOS new desing", summary: "Midnight navy with icy blue controls", accent: "#3372dd", wallpaper: "radial-gradient(ellipse at 74% 19%,#366d9a 0%,transparent 38%), radial-gradient(ellipse at 28% 88%,#2b407d 0%,transparent 46%), #0c1426" },
    { id: "furry", name: "FurrOS", summary: "Arch-inspired KDE desktop with the original FurrOS wallpaper", taskbar: true, accent: "#e23748", wallpaper: "url(assets/furros-arch-default.png) center / cover no-repeat #231016" },
    { id: "retro", taskbar: true, name: "Windows XP", summary: "An early-2000s desktop with original coastal wallpaper", accent: "#216879", wallpaper: "radial-gradient(ellipse 80% 68% at 74% 120%,#233959 76%,transparent 77%), radial-gradient(ellipse 115% 62% at 12% 125%,#32586b 92%,transparent 92.5%), radial-gradient(circle at 72% 38%,#ffe4a7 0 4.5%,transparent 4.8%), linear-gradient(180deg,#263c70 0%,#767bab 40%,#e9a483 67%,#6a839e 68%,#2d516d 100%)" }
  ];
  const hex = /^#[0-9a-f]{6}$/i;
  const validColor = value => typeof value === "string" && hex.test(value);
  const fonts = {system:"system-ui, sans-serif", rounded:"'Segoe UI', system-ui, sans-serif", serif:"Georgia, serif", mono:"Consolas, monospace"};
  const shapes = {square:"3px",soft:"10px",round:"18px"};
  const appearanceFields = ["background","surface","accent","font","shape"];
  function parseAppearance(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Appearance must be an object.");
    const appearance = {};
    for (const key of appearanceFields) {
      if (value[key] === undefined) continue;
      const valid = key === "font" ? Object.hasOwn(fonts,value[key]) : key === "shape" ? Object.hasOwn(shapes,value[key]) : validColor(value[key]);
      if (!valid) throw new Error("Invalid appearance value for " + key + ".");
      appearance[key] = value[key];
    }
    return appearance;
  }
  function appearanceVars(appearance) {
    const {background,surface,accent,font,shape} = appearance;
    return {
      ...(background ? {"--bg":background,"--tx":ink(background),"--mu":ink(background),"--terminal-bg":background,"--terminal-ink":ink(background)} : {}),
      ...(surface ? {"--sf":surface,"--sf2":surface,"--chrome":surface,"--surface-ink":ink(surface),"--bd":ink(surface)+"60"} : {}),
      ...(accent ? {"--ac":accent,"--accent-ink":ink(accent)} : {}),
      ...(fonts[font] ? {"--ui-font":fonts[font]} : {}),
      ...(shapes[shape] ? {"--ui-radius":shapes[shape]} : {}),
    };
  }
  function parseTheme(raw) {
    const theme = JSON.parse(raw);
    const name = typeof theme?.name === "string" ? theme.name.trim() : "";
    if (theme?.n1ceTheme !== 1 || !name || name.length > 40) {
      throw new Error("Enter a theme with n1ceTheme: 1 and a name of 1–40 characters.");
    }
    if (![theme.accent, theme.background, theme.surface, theme.wallpaper].every(validColor)) {
      throw new Error("Accent, background, surface and wallpaper must be six-digit hex colors.");
    }
    if (!["bottom", "left", "right"].includes(theme.dock)) throw new Error("Choose bottom, left or right for the dock.");
    return { n1ceTheme: 1, name, accent: theme.accent, background: theme.background, surface: theme.surface, wallpaper: theme.wallpaper, dock: theme.dock, ...(theme.appearance===undefined?{}:{appearance:parseAppearance(theme.appearance)}) };
  }
  function ink(color) {
    const rgb = color.slice(1).match(/../g).map(x => parseInt(x, 16) / 255)
      .map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
    return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2] > .179 ? "#000000" : "#ffffff";
  }
  window.N1Shells = { shells, parseTheme, parseAppearance, appearanceVars, ink, validColor };
})();
