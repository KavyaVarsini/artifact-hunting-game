/* ==========================================================================
   fragments.js — Map Fragment Collection & Cartographic Clue Definitions
   ========================================================================== */
(function (AH) {
  'use strict';

  class FragmentManager {
    constructor() {
      this.fragments = [];
    }

    init(fragmentDefs) {
      this.fragments = fragmentDefs.map((f, idx) =>
        Object.assign({}, f, {
          index: idx,
          collected: false
        })
      );
    }

    getAll() {
      return this.fragments;
    }

    getCollectedCount() {
      return this.fragments.filter((f) => f.collected).length;
    }

    getTotalCount() {
      return this.fragments.length;
    }

    areAllCollected() {
      return this.fragments.length > 0 && this.fragments.every((f) => f.collected);
    }

    collectById(id, inventory, audio) {
      const frag = this.fragments.find((f) => f.id === id && !f.collected);
      if (!frag) return null;

      frag.collected = true;
      audio.playMapCollect();

      inventory.addQty('fragment', 1, {
        id: 'fragment',
        name: 'Map Fragments',
        icon: 'fragment',
        usable: false,
        statusText: () => `${this.getCollectedCount()} / ${this.getTotalCount()} fragments recovered`,
        description:
          'Torn surveyor parchment pieces bearing ancient landmark symbols and compass bearings. Open the Parchment Map [M] to reconstruct the site.'
      });

      return frag;
    }
  }

  AH.FragmentManager = FragmentManager;
})(window.ArtifactHunting = window.ArtifactHunting || {});
