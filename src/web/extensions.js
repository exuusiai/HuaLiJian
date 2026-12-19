// 只按 ID 选取已注册内容。配置项和地址栏参数都不能直接加载脚本。
;(() => {
  function lookup(table, id, kind) {
    if (!table || typeof id !== 'string' || !id || !Object.hasOwn(table, id) || !table[id])
      throw Error('找不到' + kind + '「' + id + '」')
    return table[id]
  }

  function resolve(catalog, views, { unitId, themeId } = {}) {
    if (catalog.schemaVersion !== 1) throw Error('内容配置版本不兼容')
    const units = catalog.units
    if (new Set(units.map(u => u.unitId)).size !== units.length) throw Error('关卡 ID 重复')
    const unit = unitId ? units.find(u => u.unitId === unitId) : units[0]
    if (!unit || !/^[a-z0-9_-]+$/i.test(unit.unitId) ||
        !Number.isSafeInteger(unit.revision) || unit.revision < 1) throw Error('关卡或版本无效')
    const artist = lookup(catalog.artists, unit.artistId, '艺术家')
    const ink = lookup(catalog.inks, unit.inkId, '笔墨')
    const artwork = lookup(catalog.artworks, unit.artworkId, '名画')
    const theme = lookup(catalog.themes, themeId || catalog.defaultTheme, '界面主题')
    function mountFor(group, id) {
      const fn = lookup(views[group], id, group + ' 组件')
      if (typeof fn !== 'function') throw Error('组件缺少挂载函数')
      return fn
    }
    return {
      context: { unit, theme, artist, ink, artwork, catalog },
      appreciation: mountFor('activities', unit.activity),
      reward: mountFor('rewards', theme.rewardView),
      design: mountFor('exercises', unit.exercise),
    }
  }

  function applyTheme(element, theme) {
    for (const [name, value] of Object.entries(theme.tokens))
      element.style.setProperty('--' + name, value)
  }

  function avatarFor(artist, state = 'default') {
    return artist.avatars?.[state] || artist.avatars?.default || null
  }

  // 加载成功再替换原来的图标。未配置或加载失败时，保留占位。
  function showAsset(slot, path, alt) {
    if (!path) return
    const img = new Image()
    img.alt = alt
    img.onload = () => slot.replaceChildren(img)
    img.src = path
  }

  const api = { resolve, applyTheme, avatarFor, showAsset }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else globalThis.ArtExtensions = api
})()
