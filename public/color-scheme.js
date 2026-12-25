// Run before stylesheets. Keep shared, cacheable HTML independent of preference.
;(() => {
  const key = "micrantha.color-scheme"
  function apply(value) {
    const explicit = value === "light" || value === "dark"
    if (explicit) document.documentElement.dataset.phyllotaxisScheme = value
    else delete document.documentElement.dataset.phyllotaxisScheme

    const control = document.getElementById("color-scheme")
    if (control instanceof HTMLSelectElement) {
      control.value = explicit ? value : "system"
    }
  }

  function restore() {
    try {
      apply(localStorage.getItem(key))
    } catch {
      apply(null)
    }
  }

  restore()
  document.addEventListener("DOMContentLoaded", () => {
    apply(document.documentElement.dataset.phyllotaxisScheme)
  })
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) restore()
  })
  document.addEventListener(
    "input",
    ({ target }) => {
      if (
        !(target instanceof HTMLSelectElement) ||
        target.id !== "color-scheme"
      )
        return
      apply(target.value)
      try {
        if (target.value === "system") localStorage.removeItem(key)
        else localStorage.setItem(key, target.value)
      } catch {
        // Retain the choice for this document if storage is unavailable.
      }
    },
    true,
  )
})()
