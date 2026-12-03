/* ==========================================================================
   inventory.js — Explorer Satchel, Item Inspection, Consumables & SVG Icons
   ========================================================================== */
(function (AH) {
  'use strict';

  const ICONS = {
    compass: `<svg viewBox="0 0 40 40" width="36" height="36"><circle cx="20" cy="20" r="15" fill="#d4b886" stroke="#493120" stroke-width="2.2"/><circle cx="20" cy="20" r="11" fill="#efe2c4" stroke="#6d4c33" stroke-width="1.2"/><polygon points="20,9 23,20 20,18 17,20" fill="#8f3427"/><polygon points="20,31 23,20 20,22 17,20" fill="#493120"/><circle cx="20" cy="20" r="2.2" fill="#c89d47"/></svg>`,
    spade: `<svg viewBox="0 0 40 40" width="36" height="36"><line x1="20" y1="7" x2="20" y2="23" stroke="#6d4c33" stroke-width="3.5" stroke-linecap="round"/><line x1="15" y1="7" x2="25" y2="7" stroke="#493120" stroke-width="3" stroke-linecap="round"/><path d="M13 22 L27 22 L25 32 L20 36 L15 32 Z" fill="#8d949b" stroke="#241b13" stroke-width="1.8"/></svg>`,
    ration: `<svg viewBox="0 0 40 40" width="36" height="36"><rect x="11" y="13" width="18" height="19" rx="4" fill="#5e6e48" stroke="#263a28" stroke-width="2"/><rect x="16" y="7" width="8" height="6" rx="1.5" fill="#c89d47" stroke="#493120" stroke-width="1.6"/><line x1="14" y1="22" x2="26" y2="22" stroke="#efe2c4" stroke-width="2"/></svg>`,
    whetstone: `<svg viewBox="0 0 40 40" width="36" height="36"><polygon points="8,24 19,12 32,16 21,29" fill="#8f8a81" stroke="#2b2722" stroke-width="2"/><polygon points="8,24 21,29 21,33 8,28" fill="#645f58" stroke="#2b2722" stroke-width="1.6"/></svg>`,
    key: `<svg viewBox="0 0 40 40" width="36" height="36"><circle cx="14" cy="20" r="6" fill="none" stroke="#c89d47" stroke-width="3"/><circle cx="14" cy="20" r="6" fill="none" stroke="#493120" stroke-width="1"/><line x1="20" y1="20" x2="33" y2="20" stroke="#c89d47" stroke-width="3" stroke-linecap="round"/><line x1="27" y1="20" x2="27" y2="26" stroke="#c89d47" stroke-width="2.6"/><line x1="31" y1="20" x2="31" y2="25" stroke="#c89d47" stroke-width="2.6"/></svg>`,
    fragment: `<svg viewBox="0 0 40 40" width="36" height="36"><path d="M9 9 L28 7 L31 15 L27 21 L31 31 L10 33 L8 22 Z" fill="#efe2c4" stroke="#6d4c33" stroke-width="2"/><path d="M14 16 Q20 13 24 20 T20 27" fill="none" stroke="#8f3427" stroke-width="1.6" stroke-dasharray="3 2"/><circle cx="23" cy="25" r="2" fill="#493120"/></svg>`,
    treasure: `<svg viewBox="0 0 40 40" width="36" height="36"><rect x="8" y="16" width="24" height="15" rx="2" fill="#8b5a2b" stroke="#3c2411" stroke-width="2"/><path d="M8 16 Q20 8 32 16 Z" fill="#a87039" stroke="#3c2411" stroke-width="2"/><rect x="17" y="15" width="6" height="7" fill="#dfb65d" stroke="#493120" stroke-width="1.2"/></svg>`,
    artifact1: `<svg viewBox="0 0 48 48" width="46" height="46"><circle cx="24" cy="24" r="14" fill="#dfb65d" stroke="#5a3b14" stroke-width="2.2"/><circle cx="24" cy="24" r="8" fill="#c89d47" stroke="#5a3b14" stroke-width="1.5"/><circle cx="24" cy="24" r="3" fill="#efe2c4"/><path d="M24 4 L26 10 L22 10 Z M24 44 L26 38 L22 38 Z M4 24 L10 26 L10 22 Z M44 24 L38 26 L38 22 Z" fill="#c89d47" stroke="#5a3b14" stroke-width="1"/></svg>`,
    artifact2: `<svg viewBox="0 0 48 48" width="46" height="46"><circle cx="24" cy="24" r="15" fill="#b47b44" stroke="#3f2711" stroke-width="2.4"/><circle cx="24" cy="24" r="10" fill="none" stroke="#efe2c4" stroke-width="1.4" stroke-dasharray="4 2"/><polygon points="24,13 27,21 35,24 27,27 24,35 21,27 13,24 21,21" fill="#dfb65d" stroke="#3f2711" stroke-width="1.2"/></svg>`,
    artifact3: `<svg viewBox="0 0 48 48" width="46" height="46"><path d="M16 12 Q24 6 32 12" fill="none" stroke="#c9d1d9" stroke-width="2"/><polygon points="24,12 34,24 24,39 14,24" fill="#2e6f95" stroke="#18384d" stroke-width="2.2"/><polygon points="24,15 30,24 24,35 18,24" fill="#5da4cc"/><circle cx="24" cy="24" r="3.5" fill="#d9f0ff"/></svg>`,
    artifact4: `<svg viewBox="0 0 48 48" width="46" height="46"><path d="M9 32 L11 16 L18 23 L24 12 L30 23 L37 16 L39 32 Z" fill="#dfb65d" stroke="#493120" stroke-width="2.2"/><rect x="9" y="32" width="30" height="6" rx="1.5" fill="#c89d47" stroke="#493120" stroke-width="2"/><circle cx="24" cy="26" r="2.6" fill="#2e6f95"/><circle cx="15" cy="28" r="2" fill="#8f3427"/><circle cx="33" cy="28" r="2" fill="#8f3427"/></svg>`
  };

  class Inventory {
    constructor() {
      this.items = new Map();
      this.selectedId = 'compass';
    }

    initForLevel(levelConfig, levelState) {
      this.items.clear();
      this.addItem({
        id: 'compass',
        name: 'Surveyor Compass',
        icon: 'compass',
        qty: 1,
        usable: false,
        statusText: () => 'Active — Needle quivers near true site',
        description: 'A brass expedition pocket compass. Once key map fragments are gathered, its needle trembles noticeably when you draw near the true artifact burial site.'
      });

      this.addItem({
        id: 'spade',
        name: 'Excavation Spade',
        icon: 'spade',
        qty: 1,
        usable: false,
        statusText: () => `Condition: ${levelState.durability} / ${levelState.maxDurability} digs left`,
        description: 'A tempered steel folding spade. Each excavation attempt consumes 1 durability and expedition energy. Avoid digging blindly.'
      });

      if (levelConfig.startingRations > 0) {
        this.addQty('ration', levelConfig.startingRations, {
          id: 'ration',
          name: 'Field Rations',
          icon: 'ration',
          usable: true,
          statusText: () => 'Consumable (+35 Energy)',
          description: 'Dried figs, spiced tea flask, and salted provisions. Use from your satchel to restore 35 Energy during demanding digs.'
        });
      }

      if (levelConfig.startingWhetstones > 0) {
        this.addQty('whetstone', levelConfig.startingWhetstones, {
          id: 'whetstone',
          name: 'Brass Whetstone',
          icon: 'whetstone',
          usable: true,
          statusText: () => 'Consumable (+2 Spade Durability)',
          description: 'A fine-grained honing stone for reshaping and tightening a worn excavation spade (+2 Durability).'
        });
      }

      this.selectedId = 'compass';
    }

    addItem(itemDef) {
      this.items.set(itemDef.id, itemDef);
    }

    addQty(id, amount, template) {
      const existing = this.items.get(id);
      if (existing) {
        existing.qty += amount;
      } else if (template) {
        this.items.set(id, Object.assign({}, template, { qty: amount }));
      }
    }

    consumeOne(id) {
      const existing = this.items.get(id);
      if (!existing || existing.qty <= 0) return false;
      existing.qty -= 1;
      if (existing.qty <= 0) {
        this.items.delete(id);
        if (this.selectedId === id) this.selectedId = 'compass';
      }
      return true;
    }

    hasItem(id) {
      const item = this.items.get(id);
      return Boolean(item && item.qty > 0);
    }

    getList() {
      return Array.from(this.items.values());
    }

    getSelected() {
      return this.items.get(this.selectedId) || this.getList()[0] || null;
    }

    static getSvg(iconKey) {
      return ICONS[iconKey] || ICONS.treasure;
    }
  }

  AH.Inventory = Inventory;
})(window.ArtifactHunting = window.ArtifactHunting || {});
