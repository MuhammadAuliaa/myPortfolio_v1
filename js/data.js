/* Loads the site content (data/site.json) and exposes it as Site.ready.
   Add ?preview=1 to any page to preview the unsaved draft from /admin. */
(function () {
  var script = document.currentScript;
  var dataUrl = new URL("../data/site.json", script.src).href;

  try {
    var qp = new URLSearchParams(location.search);
    if (qp.get("preview") === "1") sessionStorage.setItem("sitePreview", "1");
    if (qp.get("preview") === "0") sessionStorage.removeItem("sitePreview");
  } catch (e) {}

  function draftIfPreviewing() {
    try {
      if (sessionStorage.getItem("sitePreview") !== "1") return null;
      var raw = localStorage.getItem("siteDraft");
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  var draft = draftIfPreviewing();
  var Site = window.Site = { dataUrl: dataUrl, isPreview: !!draft, data: null };

  Site.ready = (draft ? Promise.resolve(draft) : fetch(dataUrl + "?t=" + Date.now()).then(function (r) {
    if (!r.ok) throw new Error("Could not load " + dataUrl + " (" + r.status + ")");
    return r.json();
  })).then(function (data) { Site.data = data; return data; });
})();
