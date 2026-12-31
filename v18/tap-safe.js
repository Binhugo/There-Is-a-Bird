// TapTap's H5 WebView supplies CSS insets. Older Android clients can expose
// the capsule rectangle instead. Its bottom is already a viewport coordinate.
(() => {
  const root = document.documentElement
  function refreshCapsule() {
    let bottom = 0
    try {
      const rect = window.tap?.getMenuButtonBoundingClientRect?.()
      if (Number.isFinite(rect?.bottom) && rect.bottom > 0 && rect.bottom < innerHeight)
        bottom = Math.ceil(rect.bottom)
    } catch { /* The CSS safe area works without the native bridge. */ }
    root.style.setProperty('--tap-capsule-bottom', bottom + 'px')
    const css = getComputedStyle(root)
    const supplied = ['top','right','bottom','left'].some(edge =>
      parseFloat(css.getPropertyValue('--native-' + edge)) > 0)
    root.toggleAttribute('data-no-insets', !supplied && !bottom)
  }
  const touch = touchControls
  // Some embedded mobile views expose a fine pointer. Restrict the fallback
  // to the HUD, preserving the mouse's world-space pivot in input.js.
  const phone = matchMedia('(min-resolution: 1.5dppx) and (max-width: 1100px) and (max-height: 540px), (min-resolution: 1.5dppx) and (max-width: 540px) and (max-height: 1100px)')
  const bar = document.querySelector('footer.paper')
  const tools = document.querySelector('#extras'), view = document.querySelector('#view')
  function alignDock() {
    if (!(touch.matches || phone.matches) || innerHeight > innerWidth) {
      root.removeAttribute('data-split-dock')
      return
    }
    const middle = bar.getBoundingClientRect()
    if (!middle.width) return
    const split = middle.left < tools.getBoundingClientRect().right + 6 ||
      middle.right > view.getBoundingClientRect().left - 6
    root.toggleAttribute('data-split-dock', split)
  }
  if (typeof ResizeObserver === 'function') {
    const layout = new ResizeObserver(alignDock)
    for (const el of [bar, tools, view, root]) layout.observe(el)
  }
  if (touch.matches) {
    const sea = document.querySelector('#seaCanvas')
    sea.setAttribute('aria-label', '发鸠山与东海，轻点投放，拖动旋转，双指捏合缩放')
    for (const p of document.querySelectorAll('#manual .manualbody > p')) {
      if (p.textContent.startsWith('将指针放在'))
        p.textContent = '主线、自由造境和试炼中，单指拖动绕圆盘中心旋转。点左下角「观鸟」后，镜头会跟随精卫，拖动时绕她旋转。双指捏合缩放，双指一起拖动可转动视角。点右下角准星回到全景，点「俯视」规划落点。'
      else if (p.textContent.includes('左键拖动移图'))
        p.textContent = p.textContent.replace('左键拖动移图，按住右键绕指针选中的位置旋转。','单指移图，双指拖动绕当前视野中心旋转。')
    }
  }
  refreshCapsule()
  alignDock()
  for (const event of ['load', 'pageshow', 'resize', 'orientationchange'])
    window.addEventListener(event, () => { refreshCapsule(); alignDock() })
})()
