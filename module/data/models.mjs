import { ATTRIBUTES, TIERS, THREAT_TIERS } from "../rules/tiers.mjs";
import { deriveHero, paxBreakdown, validateHero, conditionLabels } from "../rules/calc.mjs";

const f = foundry.data.fields;
const num = (initial = 0, opts = {}) => new f.NumberField({ required: true, nullable: false, integer: true, initial, ...opts });
const str = (initial = "") => new f.StringField({ required: true, blank: true, initial });
const bool = (initial = false) => new f.BooleanField({ initial });
const obj = () => new f.ObjectField({ initial: {} });
const arr = (field = new f.ObjectField()) => new f.ArrayField(field, { initial: [] });
const html = () => new f.HTMLField({ initial: "" });
const attrs = () => new f.SchemaField(Object.fromEntries(ATTRIBUTES.map(k => [k, new f.SchemaField({ value: num(0) })])));
const combatState = () => new f.SchemaField({ attacks: num(0), reactionUsed: bool(), turnKey: str() });

/** Monta o perfil puro usado pelas regras. */
export function heroProfile(actor, sys = actor.system) {
  return {
    tier: sys.tier,
    attributes: Object.fromEntries(ATTRIBUTES.map(k => [k, sys.attributes[k].value])),
    paxBonus: sys.paxBonus, detBought: sys.detBought, bonuses: sys.bonuses ?? {}, buffs: sys.buffs ?? [],
    selections: sys.selections ?? {},
    items: actor.items.contents.map(i => ({ name: i.name, type: i.type, system: i.system }))
  };
}

/* -------------------------------------------- */
/*  Atores                                      */
/* -------------------------------------------- */

export class HeroData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      tier: str("D"),
      attributes: attrs(),
      determination: new f.SchemaField({ value: num(12), temp: num(0) }),
      detBought: num(0, { min: 0 }),
      paxBonus: num(0),
      conditions: num(0, { min: 0 }),
      plotPoints: num(0, { min: 0 }),
      bonuses: obj(),
      buffs: arr(),
      selections: obj(),
      identity: str("secreta"),
      details: new f.SchemaField({
        alias: str(), realName: str(), concept: str(), motivation: str(), base: str(), biography: html()
      }),
      combat: combatState(),
      chargen: new f.SchemaField({ complete: bool(), step: num(0) })
    };
  }

  prepareDerivedData() {
    const actor = this.parent;
    const profile = heroProfile(actor, this);
    this.derived = deriveHero(profile);
    this.pax = paxBreakdown(profile);
    // Personagens Legado não seguem as regras de criação (PAX, limites de Grau)
    this.issues = actor?.flags?.["jlu-rpg"]?.legacy ? [] : validateHero(profile);
    for (const k of ATTRIBUTES) this.attributes[k].total = this.derived.attributes[k];
    this.determination.max = this.derived.determinationMax;
    this.conditionBoxes = this.derived.conditionBoxes;
    this.conditionTrack = conditionLabels(this.conditionBoxes);
    this.wounded = this.conditionTrack.slice(0, this.conditions).includes("ferido");
    this.ko = this.conditions >= this.conditionBoxes;
    this.tierData = TIERS[this.tier] ?? TIERS.D;
    this.initiative = this.derived.initiative;
  }
}

export class ThreatData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      tier: str("D"),
      archetypes: arr(new f.StringField()),
      villain: bool(),
      origin: str(),
      attributes: attrs(),
      determination: new f.SchemaField({ value: num(12), max: num(12) }),
      defense: num(15), rd: num(0), initiative: num(10),
      conditions: num(0, { min: 0 }),
      conditionBoxes: num(3, { min: 1 }),
      groupArea: str(),
      attacks: arr(new f.SchemaField({ name: str(), bonus: num(0), damage: str("1d6"), range: str(), type: str("fisico"), note: str() })),
      specials: arr(new f.SchemaField({ name: str(), text: str() })),
      powers: str(), knowledge: str(), equipment: str(), limitations: str(),
      protocol: str(), contingency: str(),
      notes: html(),
      bonuses: obj(),
      buffs: arr(),
      combat: combatState()
    };
  }

  prepareDerivedData() {
    this.tierData = THREAT_TIERS[this.tier] ?? THREAT_TIERS.D;
    for (const k of ATTRIBUTES) this.attributes[k].total = this.attributes[k].value;
    this.minion = this.archetypes.includes("capanga");
    this.boxes = this.minion ? 1 : this.conditionBoxes;
    this.conditionTrack = conditionLabels(Math.max(3, this.boxes)).slice(-this.boxes);
    this.wounded = this.conditionTrack.slice(0, this.conditions).includes("ferido");
    this.ko = this.conditions >= this.boxes;
    this.derived = {
      t: this.tierData.n, attributes: Object.fromEntries(ATTRIBUTES.map(k => [k, this.attributes[k].value])),
      defense: this.defense, rd: this.rd, rdBy: {}, initiative: this.initiative, attackBonus: this.tierData.atk ?? 0,
      attackBy: { melee: 0, ranged: 0, unarmed: 0 }, damageBonus: 0, damageBy: {}, damageDie: this.tierData.die,
      block: 0, dodge: 0, testBy: {}, diceMods: {}
    };
  }
}

export class CatastropheData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      tier: str("D"),
      target: num(15), impact: num(1),
      disaster: new f.SchemaField({ value: num(8), max: num(8) }),
      clock: new f.SchemaField({ value: num(0), max: num(6) }),
      protocol: str(), contingency: str(), notes: html()
    };
  }
}

/* -------------------------------------------- */
/*  Itens                                       */
/* -------------------------------------------- */

const common = () => ({ key: str(), description: html(), source: str("Livro Básico"), meta: obj() });

export class OriginData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...common(), kit: arr(new f.StringField()), features: arr(), auto: obj(),
      kitOnly: bool(), metaLimit: bool(), mandatoryLimitation: bool(true), choices: arr(), selections: obj()
    };
  }
}

export class ArchetypeData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...common(), limitation: obj(), abilities: arr(), costMod: new f.ObjectField({ nullable: true, initial: null }),
      choices: arr(), selected: arr(new f.StringField()), selections: obj()
    };
  }
}

export class PowerData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...common(), category: str("super"), subcategory: str(), costPerGrade: num(4), techniques: bool(),
      choices: arr(), abilities: arr(), notes: str(),
      grade: num(1, { min: 0 }), freeGrades: num(0, { min: 0 }), granted: bool(), grantedBy: str(),
      limited: bool(), outOfKitAllowed: bool(), extraTechniques: num(0, { min: 0 }),
      selected: arr(new f.StringField()), selections: obj(), resource: num(0)
    };
  }
}

export class KnowledgeData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return { ...common(), cost: num(4), abilities: arr(), specialty: bool(), specialtyText: str(), free: bool(), grantedBy: str() };
  }
}

export class TraitData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...common(), tier: str("simples"), cost: num(4), prereq: new f.ObjectField({ nullable: true, initial: null }),
      repeatable: bool(), auto: new f.ObjectField({ nullable: true, initial: null }), options: new f.ObjectField({ nullable: true, initial: null }),
      limitationType: new f.StringField({ nullable: true, initial: null }), free: bool(), grantedBy: str(), selection: str()
    };
  }
}

export class EquipmentData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...common(), kind: str("gadget"), cost: num(1), equipped: bool(true), quantity: num(1, { min: 0 }), free: bool(),
      uses: new f.SchemaField({ value: num(0), max: num(0) }), label: str()
    };
  }
}
