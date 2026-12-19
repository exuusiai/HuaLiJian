// 纯逻辑。浏览器直接加载或在 Node 中作为普通 JS 模块引入。
;(() => {
  const catalog = typeof module !== 'undefined' && module.exports ? require('./catalog.js') : globalThis.ArtCatalog
  function rewardOf({ unitId, revision, artistId, inkId }) {
    if (![unitId, artistId, inkId].every(k => typeof k === 'string' && k.trim()) ||
        !Number.isSafeInteger(revision) || revision < 1) throw Error('奖励配置不完整')
    return Object.freeze({ unitId, revision, artistId, inkId })
  }
  const defaultUnit = rewardOf(catalog.units[0])

  // 每个用户、单元、版本共用一张回执，不能单独领取其中一项。
  // 本地预览用 localStorage。正式接入时把 read / save 换成可信的服务端接口。
  function open({ read, save, unit: config = defaultUnit }) {
    const unit = rewardOf(config)
    const matches = receipt => Object.keys(unit).every(key => receipt?.[key] === unit[key])
    let state, pending
    function snapshot() {
      const granted = !!state?.receipt
      return {
        phase: state?.phase ?? 'appreciation',
        receipt: granted ? { ...unit } : null,
        unlocked: granted ? [unit.artistId] : [],
        inks: granted ? [unit.inkId] : [],
      }
    }
    function accept(record) {
      if (record == null) state = null
      else if (matches(record.receipt) && ['reward','design'].includes(record.phase))
        state = { phase: record.phase, receipt: unit }
      else throw Error('通关回执与当前关卡不符')
      return snapshot()
    }
    async function restore() {
      if (pending) return pending
      return accept(await read())
    }
    function transit(phase) {
      if (pending) return pending
      const from = snapshot().phase
      if ((phase === 'reward' && from !== 'appreciation') ||
          (phase === 'design' && from !== 'reward')) return Promise.resolve(snapshot())
      pending = Promise.resolve().then(async () => {
        const result = await save({ phase, receipt: unit })
        if (result?.phase !== phase) throw Error('进度暂未保存')
        return accept(result)
      }).finally(() => { pending = null })
      return pending
    }
    return { restore, snapshot, onPass: () => transit('reward'), enterDesign: () => transit('design') }
  }

  const api = { unit: defaultUnit, open, rewardOf }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else globalThis.MuseumRewards = api
})()
