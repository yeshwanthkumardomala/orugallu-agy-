import * as THREE from 'three';
import { buildWarriorRig } from './Player.js';

/**
 * Interactive historical-flavor NPCs stationed in the village, outside the
 * Thousand Pillar Temple, and by Warangal Fort. Fictional characters clearly
 * labeled with both English and Telugu dialogue.
 */
export class NPCSystem {
  constructor(scene, texLib, addInteractable) {
    this.scene = scene;
    this.npcs = [];

    const defs = [
      {
        id: 'npc_elder',
        name: 'Somaiah',
        role: 'Village Elder (Fictional)',
        x: -4.8,
        z: 74,
        rotY: 1.1,
        cloth: '#c4b393',
        sash: '#b8762d',
        noHelmet: true,
        label: 'Speak with Village Elder',
        en: 'Welcome back, Rudra. Walk north along the lamp-lit road to Hanamkonda. Master sculptor Madhava awaits before the Thousand Pillar Temple — and watch the eastern road toward Warangal Fort, for raiders have been sighted near the Toranas.',
        te: 'స్వాగతం రుద్రా. దీపాలు వెలిగే దారిలో ఉత్తరాన ఉన్న హనుమకొండ వేయి స్తంభాల గుడికి వెళ్లు. తూర్పు మార్గంలో దోపిడీదారులు కనిపించారు — జాగ్రత్తగా ఉండు.'
      },
      {
        id: 'npc_mason',
        name: 'Madhava',
        role: 'Master Sthapati / Sculptor (Fictional)',
        x: 6.2,
        z: 39.5,
        rotY: -0.6,
        cloth: '#8f4a32',
        sash: '#d6a45b',
        noHelmet: true,
        label: 'Speak with Master Sculptor',
        en: 'Behold Rudresvara’s hall. Notice how no pillar obstructs your gaze straight past Nandi into the sanctum. Read the inscription stele, examine Nandi, and inspect the Ranga Mandapam and sanctum before traveling east to secure the road to Warangal Fort.',
        te: 'రుద్రేశ్వరుని మండపాన్ని చూడు. నంది నుండి శివలింగం వరకు ఏ స్తంభం అడ్డురాకుండా శిల్పులు నిర్మించారు. శాసనాన్ని, నందిని, మండపాన్ని దర్శించి తూర్పు కోట మార్గాన్ని రక్షించు.'
      },
      {
        id: 'npc_smith',
        name: 'Mallanna',
        role: 'Blacksmith (Fictional)',
        x: 20.5,
        z: 75,
        rotY: -Math.PI / 2,
        cloth: '#4d3d33',
        sash: '#8c3b28',
        noHelmet: true,
        label: 'Speak with Blacksmith',
        en: 'Your khanda blade, spear, and bow are ready. Press 1, 2, or 3 — or Q — to switch weapons. Hold Right Click to block with your shield or aim your bow. Strike true against the heavy shieldmen on the fort road!',
        te: 'నీ ఖండ ఖడ్గం, బల్లెం, విల్లు సిద్ధంగా ఉన్నాయి. 1, 2, 3 లేదా Q తో ఆయుధాలు మార్చు. రైట్ క్లిక్ తో డాలుతో రక్షించుకో లేదా విల్లు గురిపెట్టు.'
      },
      {
        id: 'npc_guard',
        name: 'Devaiah',
        role: 'Kakatiya Sentinel (Fictional)',
        x: 84,
        z: -28,
        rotY: -0.9,
        cloth: '#7c2b24',
        sash: '#c9933f',
        noHelmet: false,
        label: 'Speak with Fort Sentinel',
        en: 'You made it past the raiders to the Kala Toranas of Orugallu! Four twin-pillar stone gateways once framed the heart of the city. Stand proud beneath the hansa crests, warrior.',
        te: 'దోపిడీదారులను దాటుకొని ఓరుగల్లు కీర్తి తోరణాలకు చేరుకున్నావు! ఈ నాలుగు రాతి తోరణాలు రాజధాని వైభవాన్ని చాటిచెబుతాయి.'
      }
    ];

    defs.forEach((d) => {
      const rig = buildWarriorRig(texLib, {
        clothMat: new THREE.MeshStandardMaterial({ color: d.cloth, roughness: 0.88 }),
        sashMat: new THREE.MeshStandardMaterial({ color: d.sash, roughness: 0.84 }),
        armorMat: d.noHelmet
          ? new THREE.MeshStandardMaterial({ color: d.cloth, roughness: 0.9 })
          : texLib.materials.bronze,
        noHelmet: d.noHelmet
      });
      rig.weapons.sword.visible = !d.noHelmet;
      rig.weapons.shield.visible = !d.noHelmet;
      rig.weapons.spear.visible = false;
      rig.weapons.bow.visible = false;
      rig.root.position.set(d.x, 0, d.z);
      rig.root.rotation.y = d.rotY;
      scene.add(rig.root);
      this.npcs.push({ rig, data: d, phase: Math.random() * 6 });

      addInteractable({
        id: d.id,
        x: d.x,
        z: d.z,
        radius: 4.0,
        label: d.label,
        title: d.name,
        speaker: d.name,
        role: d.role,
        en: d.en,
        te: d.te
      });
    });
  }

  update(time) {
    this.npcs.forEach((n, idx) => {
      const b = Math.sin(time * 1.9 + n.phase);
      n.rig.torsoPivot.rotation.x = b * 0.025;
      n.rig.headPivot.rotation.y = Math.sin(time * 0.6 + n.phase) * 0.16;
      // Blacksmith Mallanna gently hammers at the forge!
      if (n.data.id === 'npc_smith') {
        n.rig.armR.shoulder.rotation.x = -0.6 + Math.sin(time * 3.8) * 0.72;
      }
      // Subtle ambient sway for elder & master sculptor
      if (idx === 0 || idx === 1) {
        n.rig.armL.shoulder.rotation.z = 0.14 + Math.sin(time * 1.2 + idx) * 0.08;
      }
    });
  }
}
