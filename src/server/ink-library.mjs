// 服务端笔墨适配入口。外层负责任务去重、素材归属检查、清理临时文件和保存候选版本。
// 配方由宿主明确传入。单独接入编辑器不能自动开放未发布的笔刷。

export function createInkLibrary({
  recipes = {},
  editors = {}, screen,
} = {}) {
  function lookup(id) {
    const recipe = Object.hasOwn(recipes, id) && recipes[id]
    if (!recipe || recipe.id !== id || !recipe.prompt?.trim() ||
        !Object.hasOwn(editors, recipe.editor) || typeof editors[recipe.editor] !== 'function')
      return null
    return recipe
  }
  return {
    // 宿主可据此决定是否展示「一键转化」。图标、收藏和手绘与模型可用性无关。
    available: id => Boolean(lookup(id) && typeof screen === 'function'),
    async transform({ session, work, inkId, requestId, signal }) {
      if (!session?.userId || session.allowAI !== true ||
          !Array.isArray(session.inks) || !session.inks.includes(inkId)) throw Error('笔墨不可用')
      if (!requestId || !work?.versionId || work.ownerId !== session.userId || !work.cleanImage)
        throw Error('无效的输入版本')
      const recipe = lookup(inkId)
      if (!recipe || typeof screen !== 'function') throw Error('暂未接入图像转化')
      if (await screen('input', { image: work.cleanImage }) !== true) throw Error('输入未通过审核')
      const image = await editors[recipe.editor]({
        image: work.cleanImage, prompt: recipe.prompt, requestId, signal,
      })
      if (!image || await screen('output', { image }) !== true) throw Error('输出未通过审核')
      return { source: work.versionId, inkId, recipeVersion: recipe.version, requestId, image }
    },
  }
}
