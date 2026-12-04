/* ==========================================================================
   storage.js — Persistent Progression & Settings via LocalStorage
   ========================================================================== */
(function (AH) {
  'use strict';

  const STORAGE_KEY = 'artifact_hunting_g0627_v1';

  const defaultSave = () => ({
    unlockedLevel: 1,
    bestTotalScore: 0,
    bestCampaignTime: null,
    hasSeenDemo: false,
    levels: {
      1: { completed: false, stars: 0, bestScore: 0, bestTime: null, bonusCount: 0 },
      2: { completed: false, stars: 0, bestScore: 0, bestTime: null, bonusCount: 0 },
      3: { completed: false, stars: 0, bestScore: 0, bestTime: null, bonusCount: 0 },
      4: { completed: false, stars: 0, bestScore: 0, bestTime: null, bonusCount: 0 }
    },
    settings: {
      soundEnabled: true,
      volume: 0.75,
      touchMode: 'auto'
    }
  });

  class StorageManager {
    constructor() {
      this.data = this.load();
    }

    load() {
      const base = defaultSave();
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return base;
        const parsed = JSON.parse(raw);
        const merged = Object.assign({}, base, parsed);
        merged.levels = Object.assign({}, base.levels);
        if (parsed.levels) {
          for (const id of [1, 2, 3, 4]) {
            if (parsed.levels[id]) {
              merged.levels[id] = Object.assign({}, base.levels[id], parsed.levels[id]);
            }
          }
        }
        merged.settings = Object.assign({}, base.settings, parsed.settings || {});
        return merged;
      } catch (_err) {
        return base;
      }
    }

    save() {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (_err) {
        // Ignore storage quota / privacy mode errors gracefully
      }
    }

    getSettings() {
      return this.data.settings;
    }

    updateSettings(partial) {
      Object.assign(this.data.settings, partial);
      this.save();
    }

    isLevelUnlocked(levelId) {
      return levelId <= this.data.unlockedLevel;
    }

    getLevelRecord(levelId) {
      return this.data.levels[levelId] || {
        completed: false,
        stars: 0,
        bestScore: 0,
        bestTime: null,
        bonusCount: 0
      };
    }

    recordLevelCompletion(levelId, score, stars, elapsedSeconds, bonusCount) {
      const rec = this.getLevelRecord(levelId);
      rec.completed = true;
      if (stars > rec.stars) rec.stars = stars;
      if (score > rec.bestScore) rec.bestScore = score;
      if (rec.bestTime === null || elapsedSeconds < rec.bestTime) {
        rec.bestTime = elapsedSeconds;
      }
      if (bonusCount > rec.bonusCount) rec.bonusCount = bonusCount;
      this.data.levels[levelId] = rec;

      if (levelId >= this.data.unlockedLevel && levelId < 4) {
        this.data.unlockedLevel = levelId + 1;
      }

      const sumBest = [1, 2, 3, 4].reduce((acc, id) => acc + (this.data.levels[id].bestScore || 0), 0);
      if (sumBest > this.data.bestTotalScore) {
        this.data.bestTotalScore = sumBest;
      }

      const allDone = [1, 2, 3, 4].every((id) => this.data.levels[id].completed);
      if (allDone) {
        const sumTime = [1, 2, 3, 4].reduce((acc, id) => acc + (this.data.levels[id].bestTime || 0), 0);
        if (this.data.bestCampaignTime === null || sumTime < this.data.bestCampaignTime) {
          this.data.bestCampaignTime = sumTime;
        }
      }

      this.save();
      return rec;
    }

    getTotalStars() {
      return [1, 2, 3, 4].reduce((acc, id) => acc + (this.data.levels[id].stars || 0), 0);
    }

    getTotalBestScore() {
      return this.data.bestTotalScore || 0;
    }

    getTotalBonusBest() {
      return [1, 2, 3, 4].reduce((acc, id) => acc + (this.data.levels[id].bonusCount || 0), 0);
    }

    hasSeenDemo() {
      return Boolean(this.data.hasSeenDemo);
    }

    markDemoSeen() {
      if (!this.data.hasSeenDemo) {
        this.data.hasSeenDemo = true;
        this.save();
      }
    }

    resetAll() {
      const currentSettings = Object.assign({}, this.data.settings);
      this.data = defaultSave();
      this.data.settings = currentSettings;
      this.save();
    }
  }

  AH.StorageManager = StorageManager;
})(window.ArtifactHunting = window.ArtifactHunting || {});
