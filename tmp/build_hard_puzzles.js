const fs = require('fs');

const WORD_COLORS = [
  { hex: "#dc2626", bg: "bg-[#dc2626]", border: "border-[#b91c1c]" },
  { hex: "#1c1917", bg: "bg-[#1c1917]", border: "border-black" },
  { hex: "#b91c1c", bg: "bg-[#b91c1c]", border: "border-[#991b1b]" },
  { hex: "#b45309", bg: "bg-[#b45309]", border: "border-[#92400e]" },
  { hex: "#881337", bg: "bg-[#881337]", border: "border-[#4c0519]" },
  { hex: "#0e7490", bg: "bg-[#0e7490]", border: "border-[#155e75]" },
  { hex: "#047857", bg: "bg-[#047857]", border: "border-[#065f46]" },
  { hex: "#c2410c", bg: "bg-[#c2410c]", border: "border-[#9a3412]" },
  { hex: "#3730a3", bg: "bg-[#3730a3]", border: "border-[#312e81]" },
  { hex: "#e11d48", bg: "bg-[#e11d48]", border: "border-[#be123c]" },
  { hex: "#431407", bg: "bg-[#431407]", border: "border-black" },
  { hex: "#991b1b", bg: "bg-[#991b1b]", border: "border-[#7f1d1d]" },
  { hex: "#4d7c0f", bg: "bg-[#4d7c0f]", border: "border-[#3f6212]" },
  { hex: "#6d28d9", bg: "bg-[#6d28d9]", border: "border-[#5b21b6]" },
  { hex: "#0369a1", bg: "bg-[#0369a1]", border: "border-[#075985]" },
  { hex: "#a16207", bg: "bg-[#a16207]", border: "border-[#854d0e]" },
  { hex: "#be185d", bg: "bg-[#be185d]", border: "border-[#9d174d]" },
  { hex: "#15803d", bg: "bg-[#15803d]", border: "border-[#166534]" },
  { hex: "#7c2d12", bg: "bg-[#7c2d12]", border: "border-[#431407]" },
  { hex: "#0f766e", bg: "bg-[#0f766e]", border: "border-[#115e59]" },
  { hex: "#1e3a8a", bg: "bg-[#1e3a8a]", border: "border-[#172554]" },
  { hex: "#831843", bg: "bg-[#831843]", border: "border-[#500724]" },
  { hex: "#713f12", bg: "bg-[#713f12]", border: "border-[#422006]" },
  { hex: "#312e81", bg: "bg-[#312e81]", border: "border-[#1e1b4b]" },
  { hex: "#14532d", bg: "bg-[#14532d]", border: "border-[#052e16]" }
];

function placeWords(size, wordsWithBonus, fillLetters) {
  const directions = [
    [0, 1],   // horizontal
    [0, -1],  // reverse horizontal
    [1, 0],   // vertical down
    [-1, 0],  // reverse vertical up
    [1, 1],   // diagonal down-right
    [-1, 1],  // diagonal up-right
    [1, -1],  // diagonal down-left
    [-1, -1]  // diagonal up-left
  ];

  for (let attempt = 0; attempt < 10000; attempt++) {
    const grid = Array.from({ length: size }, () => Array(size).fill(""));
    const placed = [];
    let ok = true;
    const usedDirs = new Set();

    // Sort by longest first
    const sorted = [...wordsWithBonus].sort((a, b) => b.cleanWord.length - a.cleanWord.length);

    for (let w of sorted) {
      const clean = w.cleanWord;
      const validPlacements = [];

      for (let [dr, dc] of directions) {
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const endR = r + dr * (clean.length - 1);
            const endC = c + dc * (clean.length - 1);
            if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;

            let canPlace = true;
            for (let i = 0; i < clean.length; i++) {
              const curR = r + dr * i;
              const curC = c + dc * i;
              if (grid[curR][curC] !== "" && grid[curR][curC] !== clean[i]) {
                canPlace = false;
                break;
              }
            }
            if (canPlace) {
              validPlacements.push({ r, c, dr, dc });
            }
          }
        }
      }

      if (validPlacements.length === 0) {
        ok = false;
        break;
      }

      // Prioritize less used directions
      validPlacements.sort((a, b) => {
        const aUsed = usedDirs.has(`${a.dr},${a.dc}`) ? 1 : 0;
        const bUsed = usedDirs.has(`${b.dr},${b.dc}`) ? 1 : 0;
        return (aUsed - bUsed) || (Math.random() - 0.5);
      });

      const choice = validPlacements[0];
      usedDirs.add(`${choice.dr},${choice.dc}`);

      for (let i = 0; i < clean.length; i++) {
        grid[choice.r + choice.dr * i][choice.c + choice.dc * i] = clean[i];
      }
      placed.push({
        ...w,
        r: choice.r,
        c: choice.c,
        dr: choice.dr,
        dc: choice.dc
      });
    }

    if (ok && placed.length === wordsWithBonus.length) {
      const dirCount = new Set(placed.map(p => `${p.dr},${p.dc}`)).size;
      if (dirCount >= 7) { // rich diversity of directions
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (grid[r][c] === "") {
              grid[r][c] = fillLetters[Math.floor(Math.random() * fillLetters.length)];
            }
          }
        }

        const orderMap = new Map(wordsWithBonus.map((w, idx) => [w.id, idx]));
        placed.sort((a, b) => orderMap.get(a.id) - orderMap.get(b.id));

        placed.forEach((p, idx) => {
          if (p.isBonus) {
            p.color = "#f59e0b";
            p.bgClass = "bg-amber-500";
            p.borderClass = "border-amber-400";
          } else {
            const col = WORD_COLORS[idx % WORD_COLORS.length];
            p.color = col.hex;
            p.bgClass = col.bg;
            p.borderClass = col.border;
          }
          p.found = false;
        });

        // Verification
        for (let w of placed) {
          let test = "";
          for (let i = 0; i < w.cleanWord.length; i++) {
            test += grid[w.r + w.dr * i][w.c + w.dc * i];
          }
          if (test !== w.cleanWord) {
            throw new Error(`Verification mismatch for ${w.name}: expected ${w.cleanWord} got ${test}`);
          }
        }

        return { grid, placed };
      }
    }
  }
  throw new Error("Failed after 10000 attempts");
}

const noirWords = [
  "Killer", "June", "Forensic", "Evidence", "Alibi", "Suspect", "Ledger",
  "Bloodstain", "Poison", "Dagger", "Fingerprint", "Verdict", "Autopsy",
  "Coroner", "Cadaver", "Ballistics", "Blackmail", "Detective", "Witness",
  "Motive", "Syndicate", "Arson", "Heist", "Revolver", "Conspiracy"
].map((name, idx) => ({
  id: `jh-${idx + 1}`,
  name,
  cleanWord: name.toUpperCase(),
  isBonus: idx === 0
}));

const summerWords = [
  "Homicide", "Strangler", "Bloodstain", "Coroner", "Cadaver", "Arson", "Autopsy",
  "Cabin", "Alibi", "Motive", "Weapon", "Verdict", "Lakeside", "Dock",
  "Poison", "Campfire", "Canoe", "Forensic", "Footprint", "Sheriff",
  "Summer", "Retreat", "Mystery", "Victim", "Investigator"
].map((name, idx) => ({
  id: `sh-${idx + 1}`,
  name,
  cleanWord: name.toUpperCase(),
  isBonus: idx === 0
}));

const tropicalWords = [
  "Smuggler", "Cartel", "Pirate", "Contraband", "Syndicate", "Ambush", "Ransom",
  "Yacht", "Firearm", "Betrayal", "Hostage", "Stash", "Cove", "Trafficker",
  "Cargo", "Reef", "Island", "Harbor", "Passport", "Cash",
  "Vessel", "Courier", "Radar", "Extortion", "Corruption"
].map((name, idx) => ({
  id: `th-${idx + 1}`,
  name,
  cleanWord: name.toUpperCase(),
  isBonus: idx === 0
}));

const sweetsWords = [
  "Cyanide", "Arsenic", "Poison", "Toxin", "Lethal", "Autopsy", "Dosage",
  "Coroner", "Strychnine", "Motive", "Victim", "Syrup", "Bakery", "Pastry",
  "Almond", "Confection", "Vial", "Evidence", "Laboratory", "Tainted",
  "Chemical", "Fatal", "Forensic", "Symptoms", "Antidote"
].map((name, idx) => ({
  id: `wh-${idx + 1}`,
  name,
  cleanWord: name.toUpperCase(),
  isBonus: idx === 0
}));

const noirResult = placeWords(20, noirWords, "ABCDEFGIKLMNOPRSTUVY");
const summerResult = placeWords(20, summerWords, "ABCDEFGHIKLMNOPRSTUVWY");
const tropicalResult = placeWords(20, tropicalWords, "ABCDEFGHIKLMNOPRSTUVWY");
const sweetsResult = placeWords(20, sweetsWords, "ABCDEFGHIKLMNOPRSTUVWY");

fs.writeFileSync('/tmp/hard_puzzles.json', JSON.stringify({
  noir: noirResult,
  summer: summerResult,
  tropical: tropicalResult,
  sweets: sweetsResult
}, null, 2));

console.log("SUCCESS: All 4 hard puzzles with 25 words generated and 100% verified!");
