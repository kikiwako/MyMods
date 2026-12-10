const maxSetValues = {
    armor: 0,
    weight: 0,
    weightScore: 0,
    bleed: 0,
    fire: 0,
    shock: 0,
    corrosive: 0,
    blights: 0,
    totalResists: 0
};

const maxEquipmentValues = {
    helms: { ...maxSetValues },
    chests: { ...maxSetValues },
    legs: { ...maxSetValues },
    gloves: { ...maxSetValues }
};

var type = {
    helms: "helms",
    chests: "chests",
    legs: "legs",
    gloves: "gloves"
};

const removeLastWord = (string) => {
    const words = string.split(" ");
    words.pop();
    return words.join(" ");
}

class equipment {
    constructor(type, name, armor, weight, bleed, fire, shock, corrosive, blights, openFaceHelm = false, shortName = "") {
        this.type = type;
        this.name = name;
        this.armor = armor;
        this.weight = weight;
        this.weightScore = 100 - weight;
        this.bleed = bleed;
        this.fire = fire;
        this.shock = shock;
        this.corrosive = corrosive;
        this.blights = blights;
        this.openFaceHelm = openFaceHelm;
        this.shortName = shortName;

        this.totalResists = this.bleed + this.fire + this.shock + this.corrosive + this.blights;

        for (const key in maxEquipmentValues[type]) {
            maxEquipmentValues[type][key] = Math.max(maxEquipmentValues[type][key], this[key]);
        }

        if (shortName == "" && !name.includes("*")) {
            if (name.includes("'s")) {
                this.shortName = name.split("'")[0];
            } else if (name.includes(" ")) {
                this.shortName = name;

                while (this.shortName.length > 18 && this.shortName.includes(" ")) {
                    this.shortName = removeLastWord(this.shortName);
                }
            }
        }
    }

    getPercentiles() {
        if (!this.percentiles) {

            const output = {};
            let total = 0;

            const valuesToCalculate = [
                "armor",
                "bleed",
                "blights",
                "corrosive",
                "fire",
                "shock",
                // "weightScore",
                "totalResists"
            ];

            for (const key of valuesToCalculate) {
                output[key] = this[key] / maxEquipmentValues[this.type][key] * 100;
                total += output[key];
            }

            output.average = total / valuesToCalculate.length;

            this.percentiles = output;
        }

        return this.percentiles;
    }

    getValue(id) {
        switch (id) {
            case PRIORITIES.ARMOR:
                return this.armor;
            case PRIORITIES.BLEED:
                return this.bleed;
            case PRIORITIES.FIRE:
                return this.fire;
            case PRIORITIES.SHOCK:
                return this.shock;
            case PRIORITIES.CORROSIVE:
                return this.corrosive;
            case PRIORITIES.BLIGHTS:
                return this.blights;
            case PRIORITIES.TOTAL_RESISTS:
                return this.totalResists;
            case "average":
                return this.getPercentiles().average;
            default:
                return 0;
        }
    }
}

class helm extends equipment {
    constructor(params) {
        super(type.helms, params.name, params.armor, params.weight, params.bleed, params.fire, params.shock, params.corrosive, params.blights, params.openFaceHelm, params.shortName);
    }
}

class chest extends equipment {
    constructor(params) {
        super(type.chests, params.name, params.armor, params.weight, params.bleed, params.fire, params.shock, params.corrosive, params.blights, false, params.shortName);
    }
}

class leg extends equipment {
    constructor(params) {
        super(type.legs, params.name, params.armor, params.weight, params.bleed, params.fire, params.shock, params.corrosive, params.blights, false, params.shortName);
    }
}

class glove extends equipment {
    constructor(params) {
        super(type.gloves, params.name, params.armor, params.weight, params.bleed, params.fire, params.shock, params.corrosive, params.blights, false, params.shortName);
    }
}

class equipSet {
    constructor(helm, chest, leg, glove) {
        this.helm = helm;
        this.chest = chest;
        this.leg = leg;
        this.glove = glove;

        this.pieces = [helm, chest, leg, glove];

        this.armor = addValues(this.pieces, "armor");
        this.weight = addValues(this.pieces, "weight");
        this.weightScore = addValues(this.pieces, "weightScore");
        this.bleed = addValues(this.pieces, "bleed");
        this.fire = addValues(this.pieces, "fire");
        this.shock = addValues(this.pieces, "shock");
        this.corrosive = addValues(this.pieces, "corrosive");
        this.blights = addValues(this.pieces, "blights");

        this.totalResists = this.bleed + this.fire + this.shock + this.corrosive + this.blights;

        for (const key in maxSetValues) {
            maxSetValues[key] = Math.max(maxSetValues[key], this[key]);
        }
    }

    getName() {
        return this.pieces.map(piece => "    -" + piece.name + "\n").join("");
    }

    getPercentiles() {
        if (!this.percentiles) {

            const ouput = {};
            let total = 0;

            const valuesToCalculate = [
                "armor",
                "bleed",
                "blights",
                "corrosive",
                "fire",
                "shock",
                "weightScore",
                "totalResists"
            ];

            for (const key of valuesToCalculate) {
                ouput[key] = this[key] / maxSetValues[key] * 100;
                total += ouput[key];
            }

            ouput.average = total / valuesToCalculate.length;

            this.percentiles = ouput;
        }

        return this.percentiles;
    }

    getValue(id) {
        switch (id) {
            case PRIORITIES.ARMOR:
                return this.armor;
            case PRIORITIES.BLEED:
                return this.bleed;
            case PRIORITIES.FIRE:
                return this.fire;
            case PRIORITIES.SHOCK:
                return this.shock;
            case PRIORITIES.CORROSIVE:
                return this.corrosive;
            case PRIORITIES.BLIGHTS:
                return this.blights;
            case PRIORITIES.TOTAL_RESISTS:
                return this.totalResists;
            case "average":
                return this.getPercentiles().average;
            default:
                return 0;
        }
    }
}

const padForWidth = (info, width, pad = " ") => {
    const numberText = info.toString();
    const padStart = Math.floor((width - numberText.length) / 2);
    const padEnd = width - numberText.length - padStart;

    const start = "".padStart(padStart, pad);
    const end = "".padEnd(padEnd, pad);

    return start + numberText + end;
}

const PRIORITIES = {
    ARMOR: "armor",
    BLEED: "bleed",
    FIRE: "fire",
    SHOCK: "shock",
    CORROSIVE: "corrosive",
    BLIGHTS: "blights",
    TOTAL_RESISTS: "totalResists",
};

const addValues = (list, valueName) => {
    let total = 0;

    list.forEach(item => { total += item[valueName] });

    return Math.round(total * 10) / 10;
}

const forEachSet = (callbackfn) => {
    let index = 0;
    const total = gameEquipments.helms.length * gameEquipments.chests.length * gameEquipments.gloves.length * gameEquipments.legs.length;

    gameEquipments.helms.forEach(helm => {
        gameEquipments.chests.forEach(chest => {
            gameEquipments.gloves.forEach(glove => {
                gameEquipments.legs.forEach(leg => {
                    const set = new equipSet(helm, chest, leg, glove);
                    callbackfn(set, index, total);

                    index++;
                });
            });
        });
    });
};

const isFilteredOut = (set) => {
    let output = false;

    gameEquipments.filterOut.forEach(filter => {
        const included = set.getName().toLowerCase().includes(filter.toLowerCase());
        if (included) output = true;
    });

    return output;
}

const isFilteredIn = (set) => {
    let output = false;

    gameEquipments.filterIn.forEach(filter => {
        const included = set.getName().toLowerCase().includes(filter.toLowerCase());
        if (included) output = true;
    });

    return output;
}

const getSortedSetsForWeight = (params) => {
    const { targetWeight, priority, number = 10 } = params;

    const sets = [];
    let progress = 1;

    forEachSet((set, index, total) => {
        if (index == total - 1 || index / total * 100 >= progress) {
            console.log(
                `\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n`,
                `Compiling sets with weight equal or below ${targetWeight}\n`,
                `    Sets checked: ${index}\n`,
                `    Sets kept: ${sets.length}\n`,
                `    Total sets: ${total}\n\n`,
                `    Progress: ${progress}%`
            );
            progress++;
        }
        if (set.weight <= targetWeight) {
            sets.push(set);
        }
    });

    // console.log(`Progress: 100%`);
    console.log();
    console.log("Sorting sets based on average stats" + (priority ? " and " + priority : "") + "...");
    sets.sort((a, b) => {
        const prioritySort =
            roundToNearestMultipleOf(b.getValue(priority), gameEquipments.tolerance)
            - roundToNearestMultipleOf(a.getValue(priority), gameEquipments.tolerance);

        return prioritySort || b.getValue("average") - a.getValue("average")
    });

    const output = sets.slice(0, number);

    return output;
};

const getSortedEquipments = (params) => {
    const { type, priority } = params;

    const equipments = gameEquipments[type];

    equipments.sort((a, b) => {
        const prioritySort = b.getValue(priority) - a.getValue(priority);

        return prioritySort || b.getValue("average") - a.getValue("average");
    });

    return equipments;
}

const printTable = (header, table) => {
    const columnsWidth = header.map(header => header.length);

    table.forEach((row) => {
        row.forEach((item, colIndex) => {
            columnsWidth[colIndex] = Math.max(columnsWidth[colIndex], item.toString().length);
        })
    })


    const headerLine = `| ${header.map((item, index) => padForWidth(item, columnsWidth[index])).join(" | ")} |`;
    const separatorEnds = ` ${padForWidth("", headerLine.length - 2, "-")} `;
    const separatorMiddle = `|${separatorEnds.trim()}|`;

    let output = "";
    output += separatorEnds + "\n";
    output += headerLine + "\n";
    output += separatorMiddle + "\n";

    table.forEach((row) => {
        output += `| ${row.map((item, index) => padForWidth(item, columnsWidth[index])).join(" | ")} |` + "\n";
    })

    output += separatorEnds + "\n";


    console.log(output);
}

const getGameEquipments = () => {
    let output = {
        helms: [
            new helm({ name: "Academic's Hat", armor: 12.7, weight: 5.2, bleed: 1, fire: 0, shock: 0, corrosive: 3, blights: 2, openFaceHelm: true }),
            new helm({ name: "Bandit's Mask", armor: 6.8, weight: 2.7, bleed: 2, fire: 0, shock: 0, corrosive: 3, blights: 3 }),
            new helm({ name: "Battle Helmet", armor: 13.1, weight: 5.3, bleed: 5, fire: 2, shock: 0, corrosive: 0, blights: 0, openFaceHelm: true }),
            new helm({ name: "Bloodless Crown", armor: 6.6, weight: 2.7, bleed: 15, fire: -3, shock: 3, corrosive: -3, blights: -3, openFaceHelm: true }),
            new helm({ name: "Bruiser Helmet", armor: 17.6, weight: 8.1, bleed: 1, fire: 2, shock: 0, corrosive: 1, blights: 0 }),
            new helm({ name: "Crimson Guard Shroud", armor: 15.6, weight: 6.7, bleed: 2, fire: 2, shock: 0, corrosive: 0, blights: 2 }),
            new helm({ name: "Crown of The Red Prince", armor: 6, weight: 6, bleed: -6, fire: 25, shock: -6, corrosive: -6, blights: 13, openFaceHelm: true }),
            new helm({ name: "Cultist Hat", armor: 11.1, weight: 4.6, bleed: 1, fire: 1, shock: 1, corrosive: 1, blights: 1, openFaceHelm: true }),
            new helm({ name: "Dandy Topper", armor: 12.8, weight: 5.3, bleed: 0, fire: 0, shock: 0, corrosive: 0, blights: 5, openFaceHelm: true }),
            new helm({ name: "Dendroid Mask", armor: 7.7, weight: 3.1, bleed: 2, fire: 0, shock: 0, corrosive: 2, blights: 0 }),
            new helm({ name: "Disciple Headpiece", armor: 16, weight: 7.2, bleed: 0, fire: 2, shock: 2, corrosive: 1, blights: 0 }),
            new helm({ name: "Elder Headdress", armor: 7.5, weight: 3, bleed: 0, fire: 3, shock: 0, corrosive: 0, blights: 2 }),
            new helm({ name: "Fae Royal Headcover", armor: 15.4, weight: 6.6, bleed: 2, fire: 2, shock: 0, corrosive: 0, blights: 2 }),
            new helm({ name: "Field Medic Hat", shortName: "Field M. Hat", armor: 10.6, weight: 4.4, bleed: 0, fire: 0, shock: 0, corrosive: 1, blights: 2, openFaceHelm: true }),
            new helm({ name: "Field Medic Mask", shortName: "Field M. Mask", armor: 10.6, weight: 4.4, bleed: 0, fire: 0, shock: 0, corrosive: 1, blights: 2 }),
            new helm({ name: "High Noon Hat", armor: 11.7, weight: 4.9, bleed: 0, fire: 1, shock: 1, corrosive: 1, blights: 0, openFaceHelm: true }),
            new helm({ name: "Knotted Helm", armor: 15.5, weight: 6.9, bleed: 0, fire: 0, shock: 0, corrosive: 2, blights: 1 }),
            new helm({ name: "Labyrinth Headplate", armor: 12, weight: 7, bleed: 0, fire: 2, shock: 3, corrosive: 0, blights: 0 }),
            new helm({ name: "Leto Mark I Helmet", shortName: "Leto Mk I", armor: 22.6, weight: 11.9, bleed: 3, fire: 4, shock: 2, corrosive: 4, blights: 2 }),
            new helm({ name: "Leto Mark II Helmet", shortName: "Leto Mk II", armor: 21.8, weight: 11.1, bleed: 2, fire: 3, shock: 1, corrosive: 2, blights: 1 }),
            new helm({ name: "Lodestone Crown", armor: 6.5, weight: 2.6, bleed: -2, fire: 0, shock: -1, corrosive: 0, blights: 5, openFaceHelm: true }),
            new helm({ name: "Mudtooth's Hat", armor: 10.4, weight: 4.4, bleed: 1, fire: 1, shock: 1, corrosive: 1, blights: 2, openFaceHelm: true }),
            new helm({ name: "Nanoplated Transmitter", armor: 12.4, weight: 5, bleed: 2, fire: 1, shock: 0, corrosive: 0, blights: 2 }),
            new helm({ name: "Navigator's Helm", armor: 16, weight: 7.6, bleed: -1, fire: -1, shock: 2, corrosive: 3, blights: -1 }),
            new helm({ name: "Nightstalker Shroud", armor: 10.9, weight: 4.5, bleed: 0, fire: 1, shock: 1, corrosive: 0, blights: 3, openFaceHelm: true }),
            new helm({ name: "Phetyr Sensor", armor: 19.8, weight: 9.8, bleed: 3, fire: 3, shock: 3, corrosive: 4, blights: 5 }),
            new helm({ name: "Radiant Visage", armor: 17.2, weight: 7.9, bleed: 1, fire: 1, shock: 3, corrosive: 0, blights: 1 }),
            new helm({ name: "Realmwalker Beret", armor: 7.2, weight: 2.9, bleed: 0, fire: 0, shock: 1, corrosive: 0, blights: 1, openFaceHelm: true }),
            new helm({ name: "Red Widow Headdress", armor: 13.2, weight: 5.6, bleed: 2, fire: 0, shock: 0, corrosive: 0, blights: 2 }),
            new helm({ name: "Space Worker Mask", armor: 7, weight: 2.8, bleed: 1, fire: 0, shock: 2, corrosive: 2, blights: 0 }),
            new helm({ name: "Technician Helmet", armor: 16.6, weight: 7.5, bleed: 0, fire: 1, shock: 2, corrosive: 2, blights: 0 }),
            new helm({ name: "Trainer Cap", armor: 10, weight: 4.1, bleed: 0, fire: 0, shock: 0, corrosive: 1, blights: 0, openFaceHelm: true }),
            new helm({ name: "True Crimson Crown", armor: 16.6, weight: 10, bleed: -6, fire: 35, shock: -6, corrosive: -6, blights: -6 }),
            new helm({ name: "Void Skull", armor: 15.9, weight: 7.1, bleed: 0, fire: 1, shock: 2, corrosive: 1, blights: 0 }),
            new helm({ name: "Welding Goggles", armor: 9, weight: 4, bleed: 0, fire: 3, shock: 0, corrosive: 0, blights: 0, openFaceHelm: true }),
            new helm({ name: "Zealot's Hat", armor: 11.3, weight: 4.7, bleed: 0, fire: 0, shock: 1, corrosive: 0, blights: 1 }),
            new helm({ name: "* no helm *", armor: 0, weight: 0, bleed: 0, fire: 0, shock: 0, corrosive: 0, blights: 0, openFaceHelm: true })
        ],
        gloves: [
            new glove({ name: "Academic's Gloves", armor: 12.3, weight: 5.2, bleed: 0, fire: 0, shock: 0, corrosive: 2, blights: 1 }),
            new glove({ name: "Bandit Gloves", armor: 6.8, weight: 2.7, bleed: 2, fire: 0, shock: 0, corrosive: 2, blights: 1 }),
            new glove({ name: "Battle Gloves", armor: 7.9, weight: 3.2, bleed: 1, fire: 1, shock: 0, corrosive: 1, blights: 1 }),
            new glove({ name: "Bruiser Gloves", armor: 17.6, weight: 8.1, bleed: 1, fire: 2, shock: 0, corrosive: 1, blights: 0 }),
            new glove({ name: "Crimson Guard Gauntlets", armor: 15.2, weight: 6.7, bleed: 1, fire: 1, shock: 0, corrosive: 0, blights: 1 }),
            new glove({ name: "Cultist Gloves", armor: 11.1, weight: 4.6, bleed: 0, fire: 1, shock: 1, corrosive: 1, blights: 1 }),
            new glove({ name: "Dendroid Grips", armor: 7.7, weight: 3.1, bleed: 1, fire: 0, shock: 0, corrosive: 1, blights: 1 }),
            new glove({ name: "Disciple Vambraces", armor: 16, weight: 7.2, bleed: 0, fire: 1, shock: 2, corrosive: 0, blights: 0 }),
            new glove({ name: "Elder Gloves", armor: 7.5, weight: 3, bleed: 0, fire: 2, shock: 0, corrosive: 1, blights: 1 }),
            new glove({ name: "Fae Royal Vambraces", armor: 15, weight: 6.6, bleed: 1, fire: 1, shock: 0, corrosive: 0, blights: 1 }),
            new glove({ name: "Field Medic Gloves", armor: 10.6, weight: 4.4, bleed: 2, fire: 0, shock: 0, corrosive: 1, blights: 1 }),
            new glove({ name: "High Noon Armguards", armor: 11.7, weight: 4.9, bleed: 0, fire: 2, shock: 2, corrosive: 1, blights: 0 }),
            new glove({ name: "Knotted Gloves", armor: 15.5, weight: 6.9, bleed: 1, fire: 0, shock: 0, corrosive: 2, blights: 1 }),
            new glove({ name: "Labyrinth Gauntlets", armor: 12.9, weight: 5.4, bleed: 0, fire: 3, shock: 4, corrosive: 0, blights: 0 }),
            new glove({ name: "Leto Mark I Gloves", shortName: "Leto Mk I", armor: 22.6, weight: 11.9, bleed: 2, fire: 1, shock: 2, corrosive: 3, blights: 2 }),
            new glove({ name: "Leto Mark II Gloves", shortName: "Leto Mk II", armor: 21.8, weight: 11.1, bleed: 2, fire: 1, shock: 2, corrosive: 3, blights: 1 }),
            new glove({ name: "Nanotplated Hands", armor: 7.4, weight: 3, bleed: 1, fire: 1, shock: 0, corrosive: 0, blights: 1 }),
            new glove({ name: "Nightstalker Gloves", armor: 10.9, weight: 4.5, bleed: 2, fire: 1, shock: 1, corrosive: 0, blights: 7 }),
            new glove({ name: "Phetyr Crushers", armor: 17.4, weight: 8.6, bleed: 2, fire: 2, shock: 1, corrosive: 2, blights: 1 }),
            new glove({ name: "Radiant Bracers", armor: 17.2, weight: 7.9, bleed: 1, fire: 1, shock: 2, corrosive: 0, blights: 0 }),
            new glove({ name: "Realmwalker Gloves", armor: 7.2, weight: 2.9, bleed: 0, fire: 1, shock: 1, corrosive: 0, blights: 1 }),
            new glove({ name: "Red Widow Bracers", armor: 13.1, weight: 5.6, bleed: 2, fire: 0, shock: 0, corrosive: 0, blights: 2 }),
            new glove({ name: "Space Worker Gloves", armor: 7, weight: 2.8, bleed: 1, fire: 1, shock: 1, corrosive: 1, blights: 0 }),
            new glove({ name: "Survivor Gloves", armor: 9.8, weight: 4, bleed: 1, fire: 1, shock: 1, corrosive: 1, blights: 1 }),
            new glove({ name: "Technician Gloves", armor: 16.6, weight: 7.5, bleed: 0, fire: 1, shock: 2, corrosive: 1, blights: 0 }),
            new glove({ name: "Trainer Bracer", armor: 10.1, weight: 4.1, bleed: 2, fire: 0, shock: 3, corrosive: 1, blights: 1 }),
            new glove({ name: "Void Wraps", armor: 15.9, weight: 7.1, bleed: 0, fire: 1, shock: 1, corrosive: 1, blights: 0 }),
            new glove({ name: "Zealot's Wraps", armor: 11.3, weight: 4.7, bleed: 0, fire: 1, shock: 1, corrosive: 0, blights: 1 }),
            new glove({ name: "* no gloves *", armor: 0, weight: 0, bleed: 0, fire: 0, shock: 0, corrosive: 0, blights: 0 })
        ],
        chests: [
            new chest({ name: "Academic's Overcoat", armor: 49.2, weight: 20.8, bleed: 2, fire: 0, shock: 0, corrosive: 6, blights: 3 }),
            new chest({ name: "Bandit Jacket", armor: 27.2, weight: 10.8, bleed: 3, fire: 0, shock: 0, corrosive: 2, blights: 2 }),
            new chest({ name: "Battle Shirt", armor: 31.6, weight: 12.8, bleed: 2, fire: 3, shock: 0, corrosive: 2, blights: 2 }),
            new chest({ name: "Bruiser Bodyplate", armor: 70.2, weight: 32.4, bleed: 2, fire: 6, shock: 0, corrosive: 2, blights: 0 }),
            new chest({ name: "Crimson Guard Plate", armor: 60.8, weight: 26.8, bleed: 4, fire: 3, shock: 0, corrosive: 0, blights: 2 }),
            new chest({ name: "Cultist Duster", armor: 44.6, weight: 18.4, bleed: 1, fire: 1, shock: 2, corrosive: 3, blights: 2 }),
            new chest({ name: "Dendroid Chest", armor: 30.8, weight: 12.4, bleed: 4, fire: 0, shock: 0, corrosive: 5, blights: 2 }),
            new chest({ name: "Disciple Mantle", armor: 64, weight: 28.8, bleed: 0, fire: 4, shock: 5, corrosive: 2, blights: 0 }),
            new chest({ name: "Elder Raiment", armor: 29.6, weight: 12, bleed: 0, fire: 4, shock: 0, corrosive: 2, blights: 4 }),
            new chest({ name: "Fae Royal Bodyplate", armor: 60, weight: 26.4, bleed: 4, fire: 3, shock: 0, corrosive: 0, blights: 2 }),
            new chest({ name: "Field Medic Overcoat", armor: 42.8, weight: 17.6, bleed: 9, fire: 0, shock: 0, corrosive: 0, blights: 3 }),
            new chest({ name: "High Noon Duds", armor: 47.1, weight: 19.6, bleed: 0, fire: 4, shock: 4, corrosive: 2, blights: 0 }),
            new chest({ name: "Knotted Cage", armor: 62.2, weight: 27.6, bleed: 1, fire: 0, shock: 0, corrosive: 7, blights: 3 }),
            new chest({ name: "Labyrinth Mantle", armor: 37, weight: 20, bleed: 0, fire: 4, shock: 6, corrosive: 0, blights: 0 }),
            new chest({ name: "Leto Mark I Armor", shortName: "Leto Mk I", armor: 90.4, weight: 47.5, bleed: 4, fire: 5, shock: 5, corrosive: 5, blights: 5 }),
            new chest({ name: "Leto Mark II Armor", shortName: "Leto Mk II", armor: 88.8, weight: 45.2, bleed: 3, fire: 4, shock: 4, corrosive: 3, blights: 5 }),
            new chest({ name: "Nanoplated Vestments", armor: 29.6, weight: 12, bleed: 4, fire: 2, shock: 0, corrosive: 0, blights: 4 }),
            new chest({ name: "Nightstalker Garb", armor: 43.8, weight: 18, bleed: 2, fire: 3, shock: 2, corrosive: 0, blights: 2 }),
            new chest({ name: "Phetyr Chassis", armor: 80.6, weight: 39.9, bleed: 4, fire: 6, shock: 6, corrosive: 7, blights: 3 }),
            new chest({ name: "Radiant Protector", armor: 69, weight: 31.6, bleed: 2, fire: 2, shock: 4, corrosive: 0, blights: 1 }),
            new chest({ name: "Realmwalker Tunic", armor: 29, weight: 11.6, bleed: 3, fire: 2, shock: 3, corrosive: 0, blights: 4 }),
            new chest({ name: "Red Widow Raiment", armor: 52.8, weight: 22.4, bleed: 5, fire: 0, shock: 0, corrosive: 1, blights: 4 }),
            new chest({ name: "Space Worker Body", armor: 28, weight: 11.2, bleed: 1, fire: 1, shock: 4, corrosive: 2, blights: 0 }),
            new chest({ name: "Survivor Overcoat", armor: 39.2, weight: 16, bleed: 3, fire: 2, shock: 2, corrosive: 2, blights: 2 }),
            new chest({ name: "Technician Bodyplate", armor: 66.4, weight: 30, bleed: 0, fire: 2, shock: 6, corrosive: 2, blights: 0 }),
            new chest({ name: "Trainer Clothes", armor: 40, weight: 16.4, bleed: 3, fire: 0, shock: 4, corrosive: 3, blights: 1 }),
            new chest({ name: "Void Carapace", armor: 63.6, weight: 28.4, bleed: 0, fire: 3, shock: 4, corrosive: 4, blights: 0 }),
            new chest({ name: "Zealot's Overcoat", armor: 45.2, weight: 18.8, bleed: 3, fire: 2, shock: 3, corrosive: 0, blights: 4 }),
            new chest({ name: "* no chest *", armor: 0, weight: 0, bleed: 0, fire: 0, shock: 0, corrosive: 0, blights: 0 }),
        ],
        legs: [
            new leg({ name: "Academic's Trousers", armor: 24.6, weight: 10.4, bleed: 2, fire: 0, shock: 0, corrosive: 4, blights: 1 }),
            new leg({ name: "Bandit Trousers", armor: 13.6, weight: 5.4, bleed: 2, fire: 0, shock: 0, corrosive: 2, blights: 1 }),
            new leg({ name: "Battle Slacks", armor: 15.8, weight: 6.4, bleed: 1, fire: 1, shock: 0, corrosive: 1, blights: 2 }),
            new leg({ name: "Bruiser Boots", armor: 35, weight: 16.2, bleed: 1, fire: 4, shock: 0, corrosive: 2, blights: 0 }),
            new leg({ name: "Crimson Guard Sabatons", armor: 30.4, weight: 13.4, bleed: 2, fire: 3, shock: 0, corrosive: 0, blights: 2 }),
            new leg({ name: "Cultist Britches", armor: 22.2, weight: 9.2, bleed: 1, fire: 1, shock: 1, corrosive: 2, blights: 2 }),
            new leg({ name: "Dendroid Leggings", armor: 15.4, weight: 6.2, bleed: 3, fire: 0, shock: 2, corrosive: 0, blights: 2 }),
            new leg({ name: "Disciple Greaves", armor: 32, weight: 14.4, bleed: 0, fire: 2, shock: 3, corrosive: 1, blights: 0 }),
            new leg({ name: "Elder Leggings", armor: 14.8, weight: 6, bleed: 0, fire: 3, shock: 0, corrosive: 1, blights: 2 }),
            new leg({ name: "Fae Royal Greaves", armor: 30, weight: 13.2, bleed: 2, fire: 3, shock: 0, corrosive: 0, blights: 2 }),
            new leg({ name: "Field Medic Trousers", armor: 21.4, weight: 8.8, bleed: 4, fire: 0, shock: 0, corrosive: 0, blights: 2 }),
            new leg({ name: "High Noon Soles", armor: 23.4, weight: 9.8, bleed: 0, fire: 3, shock: 2, corrosive: 2, blights: 0 }),
            new leg({ name: "Knotted Greaves", armor: 31.1, weight: 13.8, bleed: 1, fire: 0, shock: 0, corrosive: 4, blights: 2 }),
            new leg({ name: "Labyrinth Treads", armor: 19, weight: 10, bleed: 0, fire: 3, shock: 4, corrosive: 0, blights: 0 }),
            new leg({ name: "Leto Mark I Leggings", shortName: "Leto Mk I", armor: 45.2, weight: 23.7, bleed: 4, fire: 3, shock: 4, corrosive: 3, blights: 4 }),
            new leg({ name: "Leto Mark II Leggings", shortName: "Leto Mk II", armor: 44.4, weight: 22.6, bleed: 3, fire: 2, shock: 3, corrosive: 2, blights: 3 }),
            new leg({ name: "Nanoplated Waist", armor: 14.8, weight: 6, bleed: 3, fire: 2, shock: 0, corrosive: 0, blights: 2 }),
            new leg({ name: "Nightstalker Pants", armor: 21.8, weight: 9, bleed: 2, fire: 2, shock: 1, corrosive: 0, blights: 1 }),
            new leg({ name: "Phetyr Locomotor", armor: 43.8, weight: 21.7, bleed: 2, fire: 2, shock: 3, corrosive: 4, blights: 2 }),
            new leg({ name: "Radiant Greaves", armor: 34.5, weight: 15.8, bleed: 1, fire: 1, shock: 3, corrosive: 0, blights: 1 }),
            new leg({ name: "Realmwalker Pantaloons", armor: 14.5, weight: 5.8, bleed: 2, fire: 1, shock: 2, corrosive: 0, blights: 3 }),
            new leg({ name: "Red Widow Leggings", armor: 26.2, weight: 11.2, bleed: 3, fire: 0, shock: 0, corrosive: 1, blights: 3 }),
            new leg({ name: "Space Worker Legs", armor: 14, weight: 5.6, bleed: 1, fire: 1, shock: 3, corrosive: 2, blights: 0 }),
            new leg({ name: "Survivor Leggings", armor: 19.6, weight: 8, bleed: 1, fire: 1, shock: 1, corrosive: 2, blights: 1 }),
            new leg({ name: "Technician Greaves", armor: 33.2, weight: 15, bleed: 0, fire: 1, shock: 3, corrosive: 2, blights: 0 }),
            new leg({ name: "Trainer Workboots", armor: 20, weight: 8.2, bleed: 1, fire: 0, shock: 1, corrosive: 2, blights: 1 }),
            new leg({ name: "Void Greaves", armor: 31.8, weight: 14.2, bleed: 0, fire: 2, shock: 2, corrosive: 3, blights: 0 }),
            new leg({ name: "Zealot's Seaboots", armor: 22.4, weight: 9.4, bleed: 2, fire: 1, shock: 2, corrosive: 0, blights: 3 }),
            new leg({ name: "* no legs *", armor: 0, weight: 0, bleed: 0, fire: 0, shock: 0, corrosive: 0, blights: 0 })
        ],
        filterOut: [],
        filterIn: [],
        useFilterInInstead: false
    }

    return output;
};

const roundToNearestMultipleOf = (number, multiple) => {
    return Math.round(number / multiple) * multiple;
}

const gameEquipments = getGameEquipments();

const filterEquipment = (gameEquipments) => {
    for (const key in gameEquipments) {
        if (["filterOut", "filterIn", "useFilterInInstead", "fixedGear", "onlyOpenHelmets", "tolerance"].includes(key)) continue;

        if (gameEquipments.fixedGear[key]) {
            gameEquipments[key] = [gameEquipments[key].find(equipment => equipment.name === gameEquipments.fixedGear[key])];
            continue;
        }

        if (key == "helms" && gameEquipments.onlyOpenHelmets) {
            gameEquipments[key] = gameEquipments[key].filter(equipment => {
                return equipment.openFaceHelm;
            });
        }

        gameEquipments[key] = gameEquipments[key].filter(equipment => {
            let output = true;

            if (gameEquipments.useFilterInInstead) {
                output = gameEquipments.filterIn.some(filter => equipment.name.includes(filter));
            } else {
                if (equipment.name == undefined) {
                    console.log(equipment);
                }
                output = !gameEquipments.filterOut.some(filter => equipment.name.includes(filter));
            }
            return output;
        });
    }
}

const generateTabletoPrint = (params, shortNames = false) => {
    const header = [
        "Armor",
        "All Resists",
        "Bleed",
        "Blight",
        "Corrosive",
        "Fire",
        "Shock",
        "Weight",
        "Average",
        "Head",
        "Chest",
        "Legs",
        "Gloves"
    ];
    const lines = getSortedSetsForWeight(params).map(set => {
        const percentiles = set.getPercentiles();

        return [
            set.armor + ` (${parseInt(percentiles.armor)}%)`,
            set.totalResists + ` (${parseInt(percentiles.totalResists)}%)`,
            set.bleed + ` (${parseInt(percentiles.bleed)}%)`,
            set.blights + ` (${parseInt(percentiles.blights)}%)`,
            set.corrosive + ` (${parseInt(percentiles.corrosive)}%)`,
            set.fire + ` (${parseInt(percentiles.fire)}%)`,
            set.shock + ` (${parseInt(percentiles.shock)}%)`,
            set.weight + ` (${parseInt(percentiles.weightScore)}%)`,
            `${(percentiles.average).toFixed(2)}%`,
            shortNames ? set.helm.shortName : set.helm.name,
            shortNames ? set.chest.shortName : set.chest.name,
            shortNames ? set.leg.shortName : set.leg.name,
            shortNames ? set.glove.shortName : set.glove.name
        ];
    });

    return {
        header,
        lines
    }
}

const generateEquipmentTabletoPrint = (params) => {
    const header = [
        "Name",
        "Armor",
        "Total Resists",
        "Bleed",
        "Blight",
        "Corrosive",
        "Fire",
        "Shock",
        "Weight",
        "Average",
    ];

    const lines = getSortedEquipments(params).map(equipment => {
        const percentiles = equipment.getPercentiles();

        return [
            equipment.name,
            equipment.armor + ` (${parseInt(percentiles.armor)}%)`,
            equipment.totalResists + ` (${parseInt(percentiles.totalResists)}%)`,
            equipment.bleed + ` (${parseInt(percentiles.bleed)}%)`,
            equipment.blights + ` (${parseInt(percentiles.blights)}%)`,
            equipment.corrosive + ` (${parseInt(percentiles.corrosive)}%)`,
            equipment.fire + ` (${parseInt(percentiles.fire)}%)`,
            equipment.shock + ` (${parseInt(percentiles.shock)}%)`,
            equipment.weight + ` (${parseInt(percentiles.weightScore)}%)`,
            `${(percentiles.average).toFixed(2)}%`,
        ];
    });

    return {
        header,
        lines
    }
};


// Main character
gameEquipments.filterOut = [
    "Phetyr Sensor"
];

// Hardcore
const hardcoreFilterIn = [
    "Bandit",
    "Bruiser",
    "Cultist",
    "Dandy",
    "Dendroid",
    "Elder",
    "Fae Royal",
    "Medic",
    "High Noon",
    "labyrinth",
    "Leto",
    "Navigator",
    "Nightstalker",
    "Radiant",
    "Realmwalker",
    "Space Worker",
    "Trainer",
    "Void",
];

// with Yuna
const yunaFilterIn = [
    "Disciple",
    "Elder",
    "Leto",
    "Lodestone",
    "Mudtooth",
    "Nanoplated",
    "Navigator",
    "Radiant",
    "Red Widow",
    "Survivor",
    "Void",
    "Zealot",
];

gameEquipments.onlyOpenHelmets = false;
gameEquipments.filterIn = hardcoreFilterIn;
gameEquipments.useFilterInInstead = false;
gameEquipments.fixedGear = {
    // helms: "Navigator's Helm",
    // helms: "Technician Helmet",
    // helms: "Field Medic Hat",
    chests: "",
    legs: "",
    gloves: ""
};
gameEquipments.tolerance = 5;

filterEquipment(gameEquipments);

// [
//     number > targetWeight,
//     PRIORITY > value to use when sorting, (Optional)
//     number > numberOfSetsInTable, (Optional)
// ]
const params = {
    targetWeight: 50,
    priority: undefined,
    numberOfSetsInTable: undefined
}


const { header, lines } = generateTabletoPrint(params, true);
console.log();
printTable(header, lines);

const equipmentParams = {
    type: type.chests,
    priority: undefined
};

// const { header, lines } = generateEquipmentTabletoPrint(equipmentParams);
// console.log();
