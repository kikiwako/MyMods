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

class equipment {
    constructor(type, name, armor, weight, bleed, fire, shock, corrosive, blights, openFaceHelm = false, shortName) {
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
        this.shortName = shortName || name;

        this.totalResists = this.bleed + this.fire + this.shock + this.corrosive + this.blights;

        for (const key in maxEquipmentValues[type]) {
            maxEquipmentValues[type][key] = Math.max(maxEquipmentValues[type][key], this[key]);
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
            new helm({ name: "Academic's Hat", short: "Academic", armor: 12.7, weight: 5.2, bleed: 1, fire: 0, shock: 0, corrosive: 3, blights: 2, openFaceHelm: true }),
            // new equipment(type.helms, "Academic's Hat", 12.7, 5.2, 1, 0, 0, 3, 2, true),
            new equipment(type.helms, "Bandit's Mask", 6.8, 2.7, 2, 0, 0, 3, 3),
            new equipment(type.helms, "Battle Helmet", 13.1, 5.3, 5, 2, 0, 0, 0, true),
            new equipment(type.helms, "Bloodless Crown", 6.6, 2.7, 15, -3, 3, -3, -3, true),
            new equipment(type.helms, "Bruiser Helmet", 17.6, 8.1, 1, 2, 0, 1, 0),
            new equipment(type.helms, "Crimson Guard Shroud", 15.6, 6.7, 2, 2, 0, 0, 2),
            new equipment(type.helms, "Crown of The Red Prince", 6, 6, -6, 25, -6, -6, 13, true),
            new equipment(type.helms, "Cultist Hat", 11.1, 4.6, 1, 1, 1, 1, 1, true),
            new equipment(type.helms, "Dandy Topper", 12.8, 5.3, 0, 0, 0, 0, 5, true),
            new equipment(type.helms, "Dendroid Mask", 7.7, 3.1, 2, 0, 0, 2, 0),
            new equipment(type.helms, "Disciple Headpiece", 16, 7.2, 0, 2, 2, 1, 0),
            new equipment(type.helms, "Elder Headdress", 7.5, 3, 0, 3, 0, 0, 2),
            new equipment(type.helms, "Fae Royal Headcover", 15.4, 6.6, 2, 2, 0, 0, 2),
            new equipment(type.helms, "Field Medic Hat", 10.6, 4.4, 0, 0, 0, 1, 2, true),
            new equipment(type.helms, "Field Medic Mask", 10.6, 4.4, 0, 0, 0, 1, 2),
            new equipment(type.helms, "High Noon Hat", 11.7, 4.9, 0, 1, 1, 1, 0, true),
            new equipment(type.helms, "Knotted Helm", 15.5, 6.9, 0, 0, 0, 2, 1),
            new equipment(type.helms, "Labyrith Headplate", 12, 7, 0, 2, 3, 0, 0),
            new equipment(type.helms, "Leto Mark I Helmet", 22.6, 11.9, 3, 4, 2, 4, 2),
            new equipment(type.helms, "Leto Mark II Helmet", 21.8, 11.1, 2, 3, 1, 2, 1),
            new equipment(type.helms, "Lodestone Crown", 6.5, 2.6, -2, 0, -1, 0, 5, true),
            new equipment(type.helms, "Mudtooth's Hat", 10.4, 4.4, 1, 1, 1, 1, 2, true),
            new equipment(type.helms, "Nanoplated Transmitter", 12.4, 5, 2, 1, 0, 0, 2),
            new equipment(type.helms, "Navigator's Helm", 16, 7.6, -1, -1, 2, 3, -1),
            new equipment(type.helms, "Nightstalker Shroud", 10.9, 4.5, 0, 1, 1, 0, 3, true),
            new equipment(type.helms, "Phetyr Sensor", 19.8, 9.8, 3, 3, 3, 4, 5),
            new equipment(type.helms, "Radiant Visage", 17.2, 7.9, 1, 1, 3, 0, 1),
            new equipment(type.helms, "Realmwalker Beret", 7.2, 2.9, 0, 0, 1, 0, 1, true),
            new equipment(type.helms, "Red Widow Headdress", 13.2, 5.6, 2, 0, 0, 0, 2),
            new equipment(type.helms, "Space Worker Mask", 7, 2.8, 1, 0, 2, 2, 0),
            new equipment(type.helms, "Technician Helmet", 16.6, 7.5, 0, 1, 2, 2, 0),
            new equipment(type.helms, "Trainer Cap", 10, 4.1, 0, 0, 0, 1, 0, true),
            new equipment(type.helms, "True Crimson Crown", 16.6, 10, -6, 35, -6, -6, -6),
            new equipment(type.helms, "Void Skull", 15.9, 7.1, 0, 1, 2, 1, 0),
            new equipment(type.helms, "Welding Goggles", 9, 4, 0, 3, 0, 0, 0, true),
            new equipment(type.helms, "Zealot's Hat", 11.3, 4.7, 0, 0, 1, 0, 1),
            new equipment(type.helms, "* no helm *", 0, 0, 0, 0, 0, 0, 0, true)
        ],
        gloves: [
            new equipment(type.gloves, "Academic's Gloves", 12.3, 5.2, 0, 0, 0, 2, 1),
            new equipment(type.gloves, "Bandit Gloves", 6.8, 2.7, 2, 0, 0, 2, 1),
            new equipment(type.gloves, "Battle Gloves", 7.9, 3.2, 1, 1, 0, 1, 1),
            new equipment(type.gloves, "Bruiser Gloves", 17.6, 8.1, 1, 2, 0, 1, 0),
            new equipment(type.gloves, "Crimson Guard Gauntlets", 15.2, 6.7, 1, 1, 0, 0, 1),
            new equipment(type.gloves, "Cultist Gloves", 11.1, 4.6, 0, 1, 1, 1, 1),
            new equipment(type.gloves, "Dendroid Grips", 7.7, 3.1, 1, 0, 0, 1, 1),
            new equipment(type.gloves, "Disciple Vambraces", 16, 7.2, 0, 1, 2, 0, 0),
            new equipment(type.gloves, "Elder Gloves", 7.5, 3, 0, 2, 0, 1, 1),
            new equipment(type.gloves, "Fae Royal Vambraces", 15, 6.6, 1, 1, 0, 0, 1),
            new equipment(type.gloves, "Field Medic Gloves", 10.6, 4.4, 2, 0, 0, 1, 1),
            new equipment(type.gloves, "High Noon Armguards", 11.7, 4.9, 0, 2, 2, 1, 0),
            new equipment(type.gloves, "Knotted Gloves", 15.5, 6.9, 1, 0, 0, 2, 1),
            new equipment(type.gloves, "Labyrinth Gauntlets", 12.9, 5.4, 0, 3, 4, 0, 0),
            new equipment(type.gloves, "Leto Mark I Gloves", 22.6, 11.9, 2, 1, 2, 3, 2),
            new equipment(type.gloves, "Leto Mark II Gloves", 21.8, 11.1, 2, 1, 2, 3, 1),
            new equipment(type.gloves, "Nanotplated Hands", 7.4, 3, 1, 1, 0, 0, 1),
            new equipment(type.gloves, "Nightstalker Gloves", 10.9, 4.5, 2, 1, 1, 0, 7),
            new equipment(type.gloves, "Phetyr Crushers", 17.4, 8.6, 2, 2, 1, 2, 1),
            new equipment(type.gloves, "Radiant Bracers", 17.2, 7.9, 1, 1, 2, 0, 0),
            new equipment(type.gloves, "Realmwalker Gloves", 7.2, 2.9, 0, 1, 1, 0, 1),
            new equipment(type.gloves, "Red Widow Bracers", 13.1, 5.6, 2, 0, 0, 0, 2),
            new equipment(type.gloves, "Space Worker Gloves", 7, 2.8, 1, 1, 1, 1, 0),
            new equipment(type.gloves, "Survivor Gloves", 9.8, 4, 1, 1, 1, 1, 1),
            new equipment(type.gloves, "Technician Gloves", 16.6, 7.5, 0, 1, 2, 1, 0),
            new equipment(type.gloves, "Trainer Bracer", 10.1, 4.1, 2, 0, 3, 1, 1),
            new equipment(type.gloves, "Void Wraps", 15.9, 7.1, 0, 1, 1, 1, 0),
            new equipment(type.gloves, "Zealot's Wraps", 11.3, 4.7, 0, 1, 1, 0, 1),
            new equipment(type.gloves, "* no gloves *", 0, 0, 0, 0, 0, 0, 0)
        ],
        chests: [
            new equipment(type.chests, "Academic's Overcoat", 49.2, 20.8, 2, 0, 0, 6, 3),
            new equipment(type.chests, "Bandit Jacket", 27.2, 10.8, 3, 0, 0, 2, 2),
            new equipment(type.chests, "Battle Shirt", 31.6, 12.8, 2, 3, 0, 2, 2),
            new equipment(type.chests, "Bruiser Bodyplate", 70.2, 32.4, 2, 6, 0, 2, 0),
            new equipment(type.chests, "Crimson Guard Plate", 60.8, 26.8, 4, 3, 0, 0, 2),
            new equipment(type.chests, "Cultist Duster", 44.6, 18.4, 1, 1, 2, 3, 2),
            new equipment(type.chests, "Dendroid Chest", 30.8, 12.4, 4, 0, 0, 5, 2),
            new equipment(type.chests, "Disciple Mantle", 64, 28.8, 0, 4, 5, 2, 0),
            new equipment(type.chests, "Elder Raiment", 29.6, 12, 0, 4, 0, 2, 4),
            new equipment(type.chests, "Fae Royal Bodyplate", 60, 26.4, 4, 3, 0, 0, 2),
            new equipment(type.chests, "Field Medic Overcoat", 42.8, 17.6, 9, 0, 0, 0, 3),
            new equipment(type.chests, "High Noon Duds", 47.1, 19.6, 0, 4, 4, 2, 0),
            new equipment(type.chests, "Knotted Cage", 62.2, 27.6, 1, 0, 0, 7, 3),
            new equipment(type.chests, "Labyrinth Mantle", 37, 20, 0, 4, 6, 0, 0),
            new equipment(type.chests, "Leto Mark I Armor", 90.4, 47.5, 4, 5, 5, 5, 5),
            new equipment(type.chests, "Leto Mark II Armor", 88.8, 45.2, 3, 4, 4, 3, 5),
            new equipment(type.chests, "Nanoplated Vestments", 29.6, 12, 4, 2, 0, 0, 4),
            new equipment(type.chests, "Nightstalker Garb", 43.8, 18, 2, 3, 2, 0, 2),
            new equipment(type.chests, "Phetyr Chassis", 80.6, 39.9, 4, 6, 6, 7, 3),
            new equipment(type.chests, "Radiant Protector", 69, 31.6, 2, 2, 4, 0, 1),
            new equipment(type.chests, "Realmwalker Tunic", 29, 11.6, 3, 2, 3, 0, 4),
            new equipment(type.chests, "Red Widow Raiment", 52.8, 22.4, 5, 0, 0, 1, 4),
            new equipment(type.chests, "Space Worker Body", 28, 11.2, 1, 1, 4, 2, 0),
            new equipment(type.chests, "Survivor Overcoat", 39.2, 16, 3, 2, 2, 2, 2),
            new equipment(type.chests, "Technician Bodyplate", 66.4, 30, 0, 2, 6, 2, 0),
            new equipment(type.chests, "Trainer Clothes", 40, 16.4, 3, 0, 4, 3, 1),
            new equipment(type.chests, "Void Carapace", 63.6, 28.4, 0, 3, 4, 4, 0),
            new equipment(type.chests, "Zealot's Overcoat", 45.2, 18.8, 3, 2, 3, 0, 4),
            new equipment(type.chests, "* no chest *", 0, 0, 0, 0, 0, 0, 0),
        ],
        legs: [
            new equipment(type.legs, "Academic's Trousers", 24.6, 10.4, 2, 0, 0, 4, 1),
            new equipment(type.legs, "Bandit Trousers", 13.6, 5.4, 2, 0, 0, 2, 1),
            new equipment(type.legs, "Battle Slacks", 15.8, 6.4, 1, 1, 0, 1, 2),
            new equipment(type.legs, "Bruiser Boots", 35, 16.2, 1, 4, 0, 2, 0),
            new equipment(type.legs, "Crimson Guard Sabatons", 30.4, 13.4, 2, 3, 0, 0, 2),
            new equipment(type.legs, "Cultist Britches", 22.2, 9.2, 1, 1, 1, 2, 2),
            new equipment(type.legs, "Dendroid Leggings", 15.4, 6.2, 3, 0, 2, 0, 2),
            new equipment(type.legs, "Disciple Greaves", 32, 14.4, 0, 2, 3, 1, 0),
            new equipment(type.legs, "Elder Leggings", 14.8, 6, 0, 3, 0, 1, 2),
            new equipment(type.legs, "Fae Royal Greaves", 30, 13.2, 2, 3, 0, 0, 2),
            new equipment(type.legs, "Field Medic Trousers", 21.4, 8.8, 4, 0, 0, 0, 2),
            new equipment(type.legs, "High Noon Soles", 23.4, 9.8, 0, 3, 2, 2, 0),
            new equipment(type.legs, "Knotted Greaves", 31.1, 13.8, 1, 0, 0, 4, 2),
            new equipment(type.legs, "Labyrinth Treads", 19, 10, 0, 3, 4, 0, 0),
            new equipment(type.legs, "Leto Mark I Leggings", 45.2, 23.7, 4, 3, 4, 3, 4),
            new equipment(type.legs, "Leto Mark II Leggings", 44.4, 22.6, 3, 2, 3, 2, 3),
            new equipment(type.legs, "Nanoplated Waist", 14.8, 6, 3, 2, 0, 0, 2),
            new equipment(type.legs, "Nightstalker Pants", 21.8, 9, 2, 2, 1, 0, 1),
            new equipment(type.legs, "Phetyr Locomotor", 43.8, 21.7, 2, 2, 3, 4, 2),
            new equipment(type.legs, "Radiant Greaves", 34.5, 15.8, 1, 1, 3, 0, 1),
            new equipment(type.legs, "Realmwalker Pantaloons", 14.5, 5.8, 2, 1, 2, 0, 3),
            new equipment(type.legs, "Red Widow Leggings", 26.2, 11.2, 3, 0, 0, 1, 3),
            new equipment(type.legs, "Space Worker Legs", 14, 5.6, 1, 1, 3, 2, 0),
            new equipment(type.legs, "Survivor Leggings", 19.6, 8, 1, 1, 1, 2, 1),
            new equipment(type.legs, "Technician Greaves", 33.2, 15, 0, 1, 3, 2, 0),
            new equipment(type.legs, "Trainer Workboots", 20, 8.2, 1, 0, 1, 2, 1),
            new equipment(type.legs, "Void Greaves", 31.8, 14.2, 0, 2, 2, 3, 0),
            new equipment(type.legs, "Zealot's Seaboots", 22.4, 9.4, 2, 1, 2, 0, 3),
            new equipment(type.legs, "* no legs *", 0, 0, 0, 0, 0, 0, 0)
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

const generateTabletoPrint = (params) => {
    const header = [
        "Armor",
        "Total Resists",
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
            set.helm.name,
            set.chest.name,
            set.leg.name,
            set.glove.name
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
    "Crimson Guard Shroud",
    "Crown of The Red Prince"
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
    targetWeight: 75 + 15,
    priority: PRIORITIES.ARMOR,
    numberOfSetsInTable: undefined
}


const { header, lines } = generateTabletoPrint(params);
console.log();
printTable(header, lines);

const equipmentParams = {
    type: type.chests,
    priority: undefined
};

// const { header, lines } = generateEquipmentTabletoPrint(equipmentParams);
// console.log();
