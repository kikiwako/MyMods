const log = (str) => console.log(str)

const bossRushes = {
    tripleThreat: {
        name: "Triple Threat",
        bosses: 3,
        xpPerBoss: 3000,
        xpCompletionBonus: 3000,
        total: 12000
    },
    trialByFire: {
        name: "Trial by Fire",
        bosses: 7,
        xpPerBoss: 4500,
        xpCompletionBonus: 15000,
        total: 46500
    },
    theGauntlet: {
        name: "The Gauntlet",
        bosses: 19,
        xpPerBoss: 5000,
        xpCompletionBonus: 55000,
        total: 150000
    }
}

const difficultyMultiplier = {
    survivor: 1.0,
    veteran: 1.2,
    nightmare: 1.5,
    apocalypse: 2.0
}

const XpBoosts = {
    ScholarTrait: 1.15,
    Sagestone: 1.1,
    MudtoothElixir: 1.15
}

const levels = [
    { level: 0, xpToLevelUp: 5000, totalXp: 0 },
    { level: 1, xpToLevelUp: 5750, totalXp: 5000 },
    { level: 2, xpToLevelUp: 6815, totalXp: 10750 },
    { level: 3, xpToLevelUp: 8075, totalXp: 17565 },
    { level: 4, xpToLevelUp: 9565, totalXp: 25640 },
    { level: 5, xpToLevelUp: 11340, totalXp: 35205 },
    { level: 6, xpToLevelUp: 13435, totalXp: 46545 },
    { level: 7, xpToLevelUp: 15920, totalXp: 59980 },
    { level: 8, xpToLevelUp: 18870, totalXp: 75900 },
    { level: 9, xpToLevelUp: 22355, totalXp: 94770 },
    { level: 10, xpToLevelUp: 0, totalXp: 117125 }
];

const getLevelUpXp = (level) => {
    if (level < 0 || level > 10) {
        throw new Error("Invalid level. Level must be between 0 and 10.");
    }

    return levels[level].xpToLevelUp;
}

const getTotalXpForLevel = (level) => {
    if (level < 0 || level > 10) {
        throw new Error("Invalid level. Level must be between 0 and 10.");
    }

    return levels[level].totalXp;
}

const getPrismCurrentLevelXp = (level) => {
    if (level <= 0 || level > 51) {
        throw new Error("Invalid prism level. Level must be between 1 and 51.");
    }

    if (level == 51) {
        return 50000;
    }

    return (level * 300) + 4700;
}

const getPrismTotalXp = (level) => {
    if (level <= 0 || level > 51) {
        throw new Error("Invalid prism level. Level must be between 1 and 51.");
    }

    let totalXp = 0;
    for (let i = 1; i <= level; i++) {
        totalXp += getPrismCurrentLevelXp(i);
    }
    return totalXp;
}

const getTotalXpBoostMultiplier = (params) => {
    const { hasScolarTrait, hasSagestone, hasMudtoothElixir } = params;

    let multiplier = 1.0;
    if (hasScolarTrait) multiplier *= XpBoosts.ScholarTrait;
    if (hasSagestone) multiplier *= XpBoosts.Sagestone;
    if (hasMudtoothElixir) multiplier *= XpBoosts.MudtoothElixir;
    return multiplier;
}

// @bossRush: one of the boss rushes defined in the bossRushes object
// @difficulty: one of "Survivor", "Veteran", "Nightmare", "Apocalypse" or a custom multiplier number
// @xpBoosts: an object with boolean properties indicating whether the player has the Scholar Trait, 
//            Sagestone, and Mudtooth Elixir, or a custom multiplier number.
//            (e.g. { 
//                  hasScolarTrait: true, 
//                  hasSagestone: false, 
//                  hasMudtoothElixir: true 
//            })
const calculateBossRushXp = (bossRush, difficulty = 1, xpBoosts = 1) => {
    const difficultyMult = typeof difficulty == "number" ? difficulty : difficultyMultiplier[difficulty.toLowerCase()];
    const xpBoostMult = typeof xpBoosts == "number" ? xpBoosts : getTotalXpBoostMultiplier(xpBoosts);

    const boostedBossRush = { ...bossRush };
    boostedBossRush.xpPerBoss = Math.round(boostedBossRush.xpPerBoss * difficultyMult * xpBoostMult);
    boostedBossRush.xpCompletionBonus = Math.round(boostedBossRush.xpCompletionBonus * difficultyMult * xpBoostMult);
    boostedBossRush.total = Math.round(boostedBossRush.total * difficultyMult * xpBoostMult);

    return boostedBossRush;
}

const findBestBossRushAndDifficultyForXP = (targetXp, xpBoosts = 1, maxDifficulty = "Apocalypse") => {
    let bestBossRush = bossRushes.theGauntlet;
    let bestDifficulty = maxDifficulty;
    let bestXp = calculateBossRushXp(bossRushes.theGauntlet, maxDifficulty, xpBoosts).total; // Start with the highest possible XP

    for (const [bossRushName, bossRush] of Object.entries(bossRushes)) {
        for (const [difficultyName, difficultyValue] of Object.entries(difficultyMultiplier)) {
            const result = calculateBossRushXp(bossRush, difficultyValue, xpBoosts);
            const maxDifficultyValue = difficultyMultiplier[maxDifficulty.toLowerCase()];
            if (
                result.total >= targetXp &&
                result.total < bestXp &&
                difficultyValue <= maxDifficultyValue
            ) {
                bestXp = result.total;
                bestBossRush = bossRushes[bossRushName];
                bestDifficulty = difficultyName;
            }
        }
    }

    console.log(`Best Boss Rush and Difficulty for ${kSplit(targetXp)}`);
    // get names of boosts that are true
    const activeBoosts = [];
    if (xpBoosts.hasScolarTrait) activeBoosts.push("Scholar Trait");
    if (xpBoosts.hasSagestone) activeBoosts.push("Sagestone");
    if (xpBoosts.hasMudtoothElixir) activeBoosts.push("Mudtooth Elixir");
    console.log(`Active Boosts: ${activeBoosts.length > 0 ? activeBoosts.join(", ") : "None"}`);
    console.log()
    printTable(bestBossRush, bestDifficulty, xpBoosts);

    return { bossRush: bestBossRush, difficulty: bestDifficulty, totalXp: bestXp };
}

const printTable = (bossRush, difficulty, xpBoosts) => {
    const result = calculateBossRushXp(bossRush, difficulty, xpBoosts);
    console.log(`Boss Rush: ${result.name}`);
    console.log(`Difficulty: ${difficulty}`);
    console.log(`XP Per Boss: ${kSplit(result.xpPerBoss)}`);
    console.log(`Completion Bonus: ${kSplit(result.xpCompletionBonus)}`);
    console.log(`Total XP: ${kSplit(result.total)}`);
}

const kSplit = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

console.log("Lvl 51 XP:", kSplit(getPrismCurrentLevelXp(51)));
console.log("Total XP to reach prism Lvl 50:", kSplit(getPrismTotalXp(50)));

const level = 51;
const xpNeeded = getPrismCurrentLevelXp(level);

console.log("Best options for levelling prism to " + level);
console.log();
console.log("XP Needed:", kSplit(xpNeeded));
console.log();
findBestBossRushAndDifficultyForXP(xpNeeded, { hasScolarTrait: false, hasSagestone: true, hasMudtoothElixir: false });

console.log();
console.log("Current level: " + kSplit(getPrismCurrentLevelXp(level)))

// const archetypeLevel = 10;
// const archetypeXpNeeded = getTotalXpForLevel(archetypeLevel);

// console.log("Best options for levelling archetype to " + archetypeLevel);
// console.log();
// console.log("XP Needed:", kSplit(archetypeXpNeeded));
// console.log();
// findBestBossRushAndDifficultyForXP(
//     archetypeXpNeeded,
//     {
//         hasScolarTrait: false,
//         hasSagestone: false,
//         hasMudtoothElixir: false
//     },
//     "Nightmare"
// );
