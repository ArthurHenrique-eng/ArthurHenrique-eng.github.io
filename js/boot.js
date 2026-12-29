// Roda antes da primeira pintura: aplica cor e movimento salvos, sem piscar.
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  try {
    var saved = JSON.parse(localStorage.getItem("arthx-ajustes") || "{}");
    if (["vermelho", "coral", "amarelo", "branco"].indexOf(saved.accent) > -1) root.dataset.accent = saved.accent;
    if (saved.motion === "calmo") root.dataset.motion = "calmo";
  } catch (e) {}
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) root.dataset.motion = "calmo";
})();
