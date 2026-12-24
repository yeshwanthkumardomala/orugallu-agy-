/**
 * MissionManager — Tracks the playable historical story chapter:
 *   1. Explore the village & speak with Elder Somaiah (optional)
 *   2. Travel north to Hanamkonda & discover the Thousand Pillar Temple
 *   3. Inspect the 4 key historical features (Inscription, Nandi, Ranga Mandapam, Sanctum)
 *   4. Secure the eastern road by defeating at least 3 raiders
 *   5. Reach the Warangal Fort Kala Toranas (and optionally visit Ramappa Temple!)
 */
export class MissionManager {
  constructor() {
    this.inspected = new Set();
    this.spoken = new Set();
    this.discoveredTemple = false;
    this.discoveredFort = false;
    this.discoveredRamappa = false;
    this.enemiesDefeated = 0;
    this.chapterComplete = false;
    this.targetPos = { x: 0, z: 36 };
  }

  recordInspection(id) {
    if (['inspect_inscription', 'inspect_nandi', 'inspect_mandapa', 'inspect_sanctum'].includes(id)) {
      this.inspected.add(id);
      return true;
    }
    if (id.startsWith('npc_')) {
      this.spoken.add(id);
    }
    return false;
  }

  update(playerPos, enemiesDefeated) {
    this.enemiesDefeated = enemiesDefeated;
    const events = [];

    if (!this.discoveredTemple && Math.hypot(playerPos.x, playerPos.z - 22) < 34) {
      this.discoveredTemple = true;
      events.push({
        kicker: 'LOCATION DISCOVERED',
        text: 'Thousand Pillar Temple · Hanamkonda (c. 1163 CE)'
      });
    }
    if (!this.discoveredFort && Math.hypot(playerPos.x - 92, playerPos.z + 48) < 36) {
      this.discoveredFort = true;
      events.push({
        kicker: 'LOCATION DISCOVERED',
        text: 'Warangal Fort · Kakatiya Kala Toranas'
      });
    }
    if (!this.discoveredRamappa && Math.hypot(playerPos.x + 92, playerPos.z + 68) < 36) {
      this.discoveredRamappa = true;
      events.push({
        kicker: 'LOCATION DISCOVERED',
        text: 'Ramappa Temple · Palampet (c. 1213 CE)'
      });
    }

    if (!this.chapterComplete && this.inspected.size >= 4 && this.enemiesDefeated >= 3 && this.discoveredFort) {
      this.chapterComplete = true;
      events.push({ type: 'chapter_complete' });
    }

    // Update current active compass waypoint
    if (!this.discoveredTemple) {
      this.targetPos = { x: 0, z: 27 };
    } else if (this.inspected.size < 4) {
      const next = [
        { id: 'inspect_inscription', x: -15.5, z: 27 },
        { id: 'inspect_nandi', x: 0, z: 24 },
        { id: 'inspect_mandapa', x: 0, z: 0 },
        { id: 'inspect_sanctum', x: 0, z: -10 }
      ].find((i) => !this.inspected.has(i.id));
      if (next) this.targetPos = { x: next.x, z: next.z };
    } else if (this.enemiesDefeated < 3) {
      this.targetPos = { x: 60, z: -12 };
    } else {
      this.targetPos = { x: 92, z: -48 };
    }

    return events;
  }

  getObjective() {
    if (!this.discoveredTemple) {
      return {
        title: 'Reach the Thousand Pillar Temple',
        detail: 'Follow the lamp-lit road north from the village to Hanamkonda'
      };
    }
    if (this.inspected.size < 4) {
      return {
        title: `Inspect Temple Heritage (${this.inspected.size}/4)`,
        detail: 'Examine the Inscription, Nandi, Ranga Mandapam, and Shiva Sanctum'
      };
    }
    if (this.enemiesDefeated < 3) {
      return {
        title: `Clear the Warangal Fort Road (${this.enemiesDefeated}/3)`,
        detail: 'Head east from the temple courtyard and defeat the raiders'
      };
    }
    if (!this.discoveredFort) {
      return {
        title: 'Enter Warangal Fort Toranas',
        detail: 'Continue east along the stone road to the four Kala Toranas'
      };
    }
    return {
      title: 'Explore Kakatiya Lands',
      detail: 'Visit Ramappa Temple to the northwest or admire Orugallu at sunset'
    };
  }

  getQuestList() {
    return [
      {
        title: 'I. Path to Hanamkonda',
        desc: 'Journey north from the medieval village to discover the Thousand Pillar Temple.',
        done: this.discoveredTemple,
        active: !this.discoveredTemple
      },
      {
        title: `II. Stones of Rudresvara (${this.inspected.size}/4)`,
        desc: 'Inspect the Inscription Stele, Monolithic Nandi, Ranga Mandapam Pillars, and Shiva Sanctum.',
        done: this.inspected.size >= 4,
        active: this.discoveredTemple && this.inspected.size < 4
      },
      {
        title: `III. Secure the Eastern Road (${Math.min(this.enemiesDefeated, 3)}/3)`,
        desc: 'Repel the raiders ambushing travelers between Hanamkonda and Warangal Fort.',
        done: this.enemiesDefeated >= 3,
        active: this.inspected.size >= 4 && this.enemiesDefeated < 3
      },
      {
        title: 'IV. Gates of Orugallu',
        desc: 'Reach the Warangal Fort complex and stand beneath the Kakatiya Kala Toranas.',
        done: this.discoveredFort,
        active: this.enemiesDefeated >= 3 && !this.discoveredFort
      },
      {
        title: 'Side: Temple of Floating Bricks',
        desc: 'Discover Ramappa Temple in the northwestern valley.',
        done: this.discoveredRamappa,
        active: false
      }
    ];
  }

  serialize() {
    return {
      inspected: [...this.inspected],
      spoken: [...this.spoken],
      discoveredTemple: this.discoveredTemple,
      discoveredFort: this.discoveredFort,
      discoveredRamappa: this.discoveredRamappa,
      enemiesDefeated: this.enemiesDefeated,
      chapterComplete: this.chapterComplete
    };
  }

  deserialize(data) {
    if (!data) return;
    this.inspected = new Set(data.inspected || []);
    this.spoken = new Set(data.spoken || []);
    this.discoveredTemple = Boolean(data.discoveredTemple);
    this.discoveredFort = Boolean(data.discoveredFort);
    this.discoveredRamappa = Boolean(data.discoveredRamappa);
    this.enemiesDefeated = data.enemiesDefeated || 0;
    this.chapterComplete = Boolean(data.chapterComplete);
  }
}
