export class ShortcutRegistry {
  constructor() {

    this.shortcuts = new Map();

    this.keyMap = new Map();

    this.customizations = new Map();

    this.disabled = new Set();

    this._loadCustomizations();
  }

  _loadCustomizations() {
    try {
      const stored = localStorage.getItem('shortcut_customizations');
      if (stored) {
        const parsed = JSON.parse(stored);
        this.customizations = new Map(Object.entries(parsed.customizations || {}));
        this.disabled = new Set(parsed.disabled || []);
      }
    } catch (e) {
      console.warn('Failed to load shortcut customizations:', e);
    }
  }

  _saveCustomizations() {
    try {
      localStorage.setItem('shortcut_customizations', JSON.stringify({
        customizations: Object.fromEntries(this.customizations),
        disabled: Array.from(this.disabled),
      }));
    } catch (e) {
      console.warn('Failed to save shortcut customizations:', e);
    }
  }

  _normalizeKeys(keys) {
    if (!keys) return '';

    return keys
      .toLowerCase()
      .replace(/ctrl|cmd|meta/g, 'mod')
      .replace(/\s+/g, '')
      .split('+')
      .sort((a, b) => {

        const modOrder = { mod: 0, alt: 1, shift: 2 };
        const aOrder = modOrder[a] ?? 99;
        const bOrder = modOrder[b] ?? 99;
        return aOrder - bOrder;
      })
      .join('+');
  }

  validate(config) {
    const errors = [];

    if (!config.id) {
      errors.push('Shortcut ID is required');
    }

    if (!config.keys && !config.defaultKeys) {
      errors.push('Key combination is required');
    }

    if (!config.description) {
      errors.push('Description is required');
    }

    if (config.action && typeof config.action !== 'function') {
      errors.push('Action must be a function');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  checkConflict(keys, scope, excludeId = null) {
    const normalizedKeys = this._normalizeKeys(keys);
    const conflictIds = this.keyMap.get(normalizedKeys);

    if (!conflictIds || conflictIds.length === 0) return null;

    for (const id of conflictIds) {
      if (id === excludeId) continue;

      const existing = this.shortcuts.get(id);
      if (!existing) continue;

      if (this._scopesConflict(scope, existing.scope)) {
        return existing;
      }
    }

    return null;
  }

  _scopesConflict(scope1, scope2) {

    if (scope1 === 'GLOBAL' || scope2 === 'GLOBAL') {
      return true;
    }

    if (scope1 === scope2) {
      return true;
    }

    if (scope1 === 'MODAL' && ['PAGE', 'COMPONENT'].includes(scope2)) {
      return true;
    }
    if (scope2 === 'MODAL' && ['PAGE', 'COMPONENT'].includes(scope1)) {
      return true;
    }

    return false;
  }

  register(config) {

    const validation = this.validate(config);
    if (!validation.valid) {
      console.error('Invalid shortcut config:', validation.errors);
      return { success: false, error: validation.errors.join(', ') };
    }

    const keys = this.customizations.get(config.id) || config.keys || config.defaultKeys;
    const normalizedKeys = this._normalizeKeys(keys);

    const conflict = this.checkConflict(normalizedKeys, config.scope || 'GLOBAL', config.id);
    if (conflict) {
      console.warn(
        `Shortcut conflict: "${config.id}" conflicts with "${conflict.id}" for keys "${keys}"`
      );

      config._conflictsWith = conflict.id;
    }

    const shortcut = {
      id: config.id,
      keys: normalizedKeys,
      originalKeys: config.keys || config.defaultKeys,
      description: config.description,
      category: config.category || 'General',
      scope: config.scope || 'GLOBAL',
      priority: config.priority || 'NORMAL',
      action: config.action,
      component: config.component,
      enabled: !this.disabled.has(config.id),
      globalOverride: config.globalOverride || false,
      _conflictsWith: config._conflictsWith,
    };

    this.shortcuts.set(config.id, shortcut);

    if (!this.keyMap.has(normalizedKeys)) {
      this.keyMap.set(normalizedKeys, []);
    }
    const keyIds = this.keyMap.get(normalizedKeys);
    if (!keyIds.includes(config.id)) {
      keyIds.push(config.id);
    }

    return { success: true, id: config.id };
  }

  unregister(id) {
    const shortcut = this.shortcuts.get(id);
    if (!shortcut) return;

    const keyIds = this.keyMap.get(shortcut.keys);
    if (keyIds) {
      const index = keyIds.indexOf(id);
      if (index !== -1) {
        keyIds.splice(index, 1);
      }
      if (keyIds.length === 0) {
        this.keyMap.delete(shortcut.keys);
      }
    }

    this.shortcuts.delete(id);
  }

  updateKeys(id, newKeys) {
    const shortcut = this.shortcuts.get(id);
    if (!shortcut) {
      return { success: false, error: 'Shortcut not found' };
    }

    const normalizedKeys = this._normalizeKeys(newKeys);

    const conflict = this.checkConflict(normalizedKeys, shortcut.scope, id);
    if (conflict) {
      return { success: false, error: `Conflicts with "${conflict.description}"` };
    }

    const oldKeyIds = this.keyMap.get(shortcut.keys);
    if (oldKeyIds) {
      const index = oldKeyIds.indexOf(id);
      if (index !== -1) {
        oldKeyIds.splice(index, 1);
      }
    }

    shortcut.keys = normalizedKeys;

    if (!this.keyMap.has(normalizedKeys)) {
      this.keyMap.set(normalizedKeys, []);
    }
    this.keyMap.get(normalizedKeys).push(id);

    this.customizations.set(id, newKeys);
    this._saveCustomizations();

    return { success: true };
  }

  resetToDefault(id) {
    const shortcut = this.shortcuts.get(id);
    if (!shortcut) return;

    this.customizations.delete(id);
    this._saveCustomizations();

    if (shortcut.originalKeys) {
      this.updateKeys(id, shortcut.originalKeys);
    }
  }

  resetAllToDefaults() {
    this.customizations.clear();
    this.disabled.clear();
    this._saveCustomizations();

    for (const [id, shortcut] of this.shortcuts) {
      if (shortcut.originalKeys) {
        this.updateKeys(id, shortcut.originalKeys);
      }
      shortcut.enabled = true;
    }
  }

  setEnabled(id, enabled) {
    const shortcut = this.shortcuts.get(id);
    if (!shortcut) return;

    shortcut.enabled = enabled;

    if (enabled) {
      this.disabled.delete(id);
    } else {
      this.disabled.add(id);
    }

    this._saveCustomizations();
  }

  getAllShortcuts() {
    return Array.from(this.shortcuts.values()).filter(s => s.enabled);
  }

  getShortcut(id) {
    return this.shortcuts.get(id) || null;
  }

  getShortcutsByScope(scope) {
    return this.getAllShortcuts().filter(s => s.scope === scope);
  }

  getShortcutsByCategory(category) {
    return this.getAllShortcuts().filter(s => s.category === category);
  }

  export() {
    return {
      shortcuts: Array.from(this.shortcuts.values()),
      customizations: Object.fromEntries(this.customizations),
      disabled: Array.from(this.disabled),
    };
  }

  import(data) {
    if (data.customizations) {
      this.customizations = new Map(Object.entries(data.customizations));
    }
    if (data.disabled) {
      this.disabled = new Set(data.disabled);
    }
    this._saveCustomizations();
  }
}

export default ShortcutRegistry;
