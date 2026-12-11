(function () {
  "use strict";

  var DATA_URL = "../data/site.json";
  var DRAFT_KEY = "siteDraft";
  var CFG_KEY = "siteAdminGithub";
  var UPLOAD_DIR = "assets/img/uploads";

  var SOCIAL_TYPES = [["youtube", "YouTube"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["linkedin", "LinkedIn"], ["github", "GitHub"], ["x", "X (Twitter)"], ["website", "Website"]];

  /* ------------------------------------------------------------------ *
   * Content schema. Each section has blocks; a block edits either an    *
   * object or a list of objects at `path` inside the site data.         *
   * ------------------------------------------------------------------ */
  var SECTIONS = [
    {
      id: "profile", title: "Profile", lead: "Your name, headline, intro and links. Shown on the home page, About page and footer.",
      blocks: [
        { kind: "object", path: ["profile"], cols: true, fields: [
          { key: "name", label: "Full name" },
          { key: "initials", label: "Initials", help: "Shown when the avatar image is missing." },
          { key: "avatar", label: "Avatar image", type: "image", cropAspect: 1, wide: true },
          { key: "headline", label: "Home headline", wide: true },
          { key: "intro", label: "Home intro", type: "textarea", wide: true, help: "Add clickable links with Markdown: [Nawatech](https://example.com). Links appear underlined on the home page." },
          { key: "location", label: "Location" },
          { key: "email", label: "Email", type: "email" }
        ] },
        { kind: "list", title: "Social links", path: ["profile", "socials"], blank: { type: "github", url: "" },
          itemTitle: function (s) { return (SOCIAL_TYPES.filter(function (t) { return t[0] === s.type; })[0] || [0, s.type])[1]; },
          itemSub: function (s) { return s.url; },
          fields: [
            { key: "type", label: "Network", type: "select", options: SOCIAL_TYPES },
            { key: "url", label: "URL", type: "url" }
          ] }
      ]
    },
    {
      id: "home", title: "Home photos", lead: "The tilted photo cards under the home-page intro. Drag-scroll on the site.",
      blocks: [
        { kind: "list", path: ["strip"], blank: { image: "", filename: "", label: "", caption: "" },
          itemTitle: function (p) { return p.label || "Untitled photo"; }, itemSub: function (p) { return p.caption; },
          fields: [
            { key: "image", label: "Image", type: "image", filenameKey: "filename", wide: true, help: "The original file name appears on the back of the card." },
            { key: "label", label: "Fallback label", help: "Shown only if the image can't load." },
            { key: "caption", label: "Caption (shown on the back)" }
          ] }
      ]
    },
    {
      id: "work", title: "Work", lead: "Work experience. Jobs ticked “Current job” appear in the Work card on the home page.",
      blocks: [
        { kind: "list", path: ["work"], cols: true,
          blank: { company: "", location: "", role: "", type: "", start: "", end: "", current: false, duration: "", logo: "", logoImage: "", bullets: [] },
          itemTitle: function (j) { return (j.role || "New role") + (j.company ? " · " + j.company : ""); },
          itemSub: function (j) { return j.current ? "" : j.end || ""; },
          itemBadge: function (j) { return j.current ? "Current" : ""; },
          fields: [
            { key: "company", label: "Company" },
            { key: "location", label: "Location" },
            { key: "role", label: "Role" },
            { key: "type", label: "Type", help: "e.g. Full time, Part time, Internship" },
            { key: "start", label: "Start", type: "month" },
            { key: "end", label: "End", type: "month", help: "Ignored when “Current job” is ticked." },
            { key: "current", label: "Current job (show on home page)", type: "checkbox" },
            { key: "duration", label: "Duration label", help: "e.g. 6 months" },
            { key: "logo", label: "Logo initials", help: "Fallback shown when a company logo image isn't set or can't load." },
            { key: "logoImage", label: "Company logo image", type: "image" },
            { key: "bullets", label: "Highlights", type: "lines", wide: true, help: "One per line. Use **bold** for emphasis." }
          ] }
      ]
    },
    {
      id: "education", title: "Education & awards", lead: "Shown on the Experience page.",
      blocks: [
        { kind: "list", title: "Education", path: ["education"], cols: true, blank: { school: "", degree: "", period: "", detail: "" },
          itemTitle: function (e) { return e.school || "New school"; }, itemSub: function (e) { return e.period; },
          fields: [
            { key: "school", label: "School" }, { key: "degree", label: "Degree" },
            { key: "period", label: "Period", help: "e.g. 2020 – 2024" }, { key: "detail", label: "Extra detail" }
          ] },
        { kind: "list", title: "Honors & awards", path: ["awards"], cols: true, blank: { date: "", title: "", detail: "" },
          itemTitle: function (a) { return a.title || "New award"; }, itemSub: function (a) { return a.date; },
          fields: [
            { key: "date", label: "Date", help: "Free text, e.g. 10/23" }, { key: "title", label: "Title" },
            { key: "detail", label: "Description", type: "textarea", wide: true }
          ] },
        { kind: "list", title: "Certifications", path: ["certifications"], cols: true, blank: { date: "", title: "", detail: "" },
          itemTitle: function (a) { return a.title || "New certification"; }, itemSub: function (a) { return a.date; },
          fields: [
            { key: "date", label: "Date", help: "Free text, e.g. 05/22" }, { key: "title", label: "Title" },
            { key: "detail", label: "Description", type: "textarea", wide: true }
          ] }
      ]
    },
    {
      id: "skills", title: "Skills", lead: "Skill groups shown as the “Toolbox” on the About page.",
      blocks: [
        { kind: "list", path: ["skills"], blank: { group: "", items: [] },
          itemTitle: function (g) { return g.group || "New group"; }, itemSub: function (g) { return (g.items || []).length + " skills"; },
          fields: [
            { key: "group", label: "Group name" },
            { key: "items", label: "Skills", type: "lines", help: "One per line." }
          ] }
      ]
    },
    {
      id: "articles", title: "Writing", lead: "Articles and videos. The 3 newest items appear in Latest on the home page; the 3 newest writing items are featured on the Writing page.",
      blocks: [
        { kind: "list", path: ["articles"], cols: true, blank: { type: "article", title: "", slug: "", date: "", url: "", summary: "", image: "", body: "" },
          itemTitle: function (a) { return a.title || (a.type === "video" ? "New video" : "New article"); }, itemSub: function (a) { return a.date; },
          fields: [
            { key: "type", label: "Content type", type: "select", options: [["article", "Article"], ["video", "Video"]] },
            { key: "title", label: "Title", wide: true },
            { key: "slug", label: "URL slug", help: "Articles link to post.html?p=<slug>. Leave empty to generate it from the title." },
            { key: "date", label: "Date", type: "date" },
            { key: "image", label: "Cover image / video thumbnail", type: "image", wide: true, help: "YouTube video URLs auto-fill this thumbnail; you can replace it with a custom image." },
            { key: "summary", label: "Summary", type: "textarea", wide: true, help: "Shown in the lists." },
            { key: "body", label: "Article body", type: "textarea", rows: 18, mono: true, wide: true,
              help: "Leave empty for videos. Markdown: ## heading, **bold**, *italic*, [link](url), - list, 1. list, > quote, ``` code ```, ![alt](image-url \"caption\")." },
            { key: "url", label: "External URL", type: "url", wide: true, help: "Videos link here; articles may use this for an original source." }
          ] }
      ]
    },
    {
      id: "projects", title: "Projects", lead: "Projects page and its filter categories.",
      blocks: [
        { kind: "list", title: "Categories", path: ["categories"], cols: true, blank: { id: "", label: "" },
          itemTitle: function (c) { return c.label || "New category"; }, itemSub: function (c) { return c.id; },
          fields: [
            { key: "id", label: "ID", help: "Short code, e.g. ml. Projects reference this." },
            { key: "label", label: "Label" }
          ] },
        { kind: "list", title: "Projects", path: ["projects"], cols: true, blank: { title: "", category: "", icon: "", iconImage: "", url: "", summary: "" },
          itemTitle: function (p) { return p.title || "New project"; }, itemSub: function (p) { return p.category; },
          fields: [
            { key: "title", label: "Title", wide: true },
            { key: "category", label: "Category", type: "select", options: function (d) { return (d.categories || []).map(function (c) { return [c.id, c.label]; }); } },
            { key: "icon", label: "Icon text", help: "2–3 letters in the circle, e.g. CNN." },
            { key: "iconImage", label: "Icon image", type: "image", help: "Optional image shown instead of the icon text." },
            { key: "url", label: "Link", type: "url", wide: true },
            { key: "summary", label: "Summary", type: "textarea", wide: true }
          ] }
      ]
    },
    {
      id: "pages", title: "Page texts", lead: "Headings and intro text for each page.",
      blocks: [
        { kind: "object", title: "About page", path: ["pages", "about"], fields: [
          { key: "title", label: "Heading" },
          { key: "photo", label: "Photo", type: "image", cropAspect: 5 / 6 },
          { key: "paragraphs", label: "Paragraphs", type: "lines", help: "One paragraph per line." }
        ] },
        { kind: "object", title: "Writing page", path: ["pages", "writing"], fields: [
          { key: "title", label: "Heading" }, { key: "intro", label: "Intro", type: "textarea" }
        ] },
        { kind: "object", title: "Projects page", path: ["pages", "projects"], fields: [
          { key: "title", label: "Heading" }, { key: "intro", label: "Intro", type: "textarea" }
        ] },
        { kind: "object", title: "Experience page", path: ["pages", "experience"], fields: [
          { key: "title", label: "Heading" }, { key: "intro", label: "Intro", type: "textarea" }
        ] }
      ]
    },
    { id: "github", title: "GitHub setup", special: true }
  ];

  /* ------------------------------ state ------------------------------ */
  var state = { data: null, published: "", section: "profile", open: {} };
  var $ = function (s) { return document.querySelector(s); };
  var statusEl = $("#status"), panel = $("#panel");

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k.indexOf("on") === 0) n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    });
    [].concat(children || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }

  function getAt(obj, path) { return path.reduce(function (o, k) { return o == null ? o : o[k]; }, obj); }
  function ensureAt(obj, path, init) {
    var o = obj;
    path.forEach(function (k, i) { if (o[k] == null) o[k] = i === path.length - 1 ? init : {}; o = o[k]; });
    return o;
  }

  // Drops blank lines from string arrays so saved JSON stays tidy
  function cleaned(data) {
    return JSON.parse(JSON.stringify(data, function (k, v) {
      return Array.isArray(v) && v.every(function (x) { return typeof x === "string"; })
        ? v.map(function (s) { return s.trim(); }).filter(Boolean) : v;
    }));
  }
  function serialize(data) { return JSON.stringify(cleaned(data), null, 2) + "\n"; }
  function isDirty() { return serialize(state.data) !== state.published; }

  var saveTimer;
  function changed() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(DRAFT_KEY, serialize(state.data)); } catch (e) {}
      refreshStatus();
    }, 250);
    refreshStatus();
  }
  function setStatus(msg, kind) { statusEl.textContent = msg; statusEl.className = "admin-status" + (kind ? " " + kind : ""); }
  function refreshStatus() {
    if (isDirty()) setStatus("Unsaved changes (kept as a draft in this browser).", "dirty");
    else setStatus("No changes.", "");
  }

  /* ------------------------------ fields ----------------------------- */
  function fieldEl(obj, f, onChange) {
    var wrap = el("label", { class: "field" + (f.wide ? " wide" : "") });
    var input;
    if (f.type === "checkbox") {
      wrap.className = "check" + (f.wide ? " wide" : "");
      input = el("input", { type: "checkbox" });
      input.checked = !!obj[f.key];
      input.addEventListener("change", function () { obj[f.key] = input.checked; onChange(); });
      wrap.appendChild(input); wrap.appendChild(document.createTextNode(f.label));
      return wrap;
    }
    wrap.appendChild(el("span", { text: f.label }));

    if (f.type === "textarea" || f.type === "lines") {
      input = el("textarea", { rows: f.rows || (f.type === "lines" ? 6 : 3) });
      if (f.mono) input.style.fontFamily = "ui-monospace, SFMono-Regular, Menlo, monospace";
      input.value = f.type === "lines" ? (obj[f.key] || []).join("\n") : (obj[f.key] || "");
      input.addEventListener("input", function () {
        obj[f.key] = f.type === "lines" ? input.value.split("\n") : input.value; onChange();
      });
      if (f.type === "lines") input.addEventListener("blur", function () {
        obj[f.key] = input.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
        input.value = obj[f.key].join("\n");
      });
    } else if (f.type === "select") {
      input = el("select");
      var opts = typeof f.options === "function" ? f.options(state.data) : f.options;
      if (obj[f.key] && !opts.some(function (o) { return o[0] === obj[f.key]; })) opts = opts.concat([[obj[f.key], obj[f.key]]]);
      opts.forEach(function (o) { input.appendChild(el("option", { value: o[0], text: o[1] })); });
      input.value = obj[f.key] || (opts[0] && opts[0][0]) || "";
      if (!obj[f.key] && opts[0]) obj[f.key] = opts[0][0];
      input.addEventListener("change", function () { obj[f.key] = input.value; onChange(); });
    } else if (f.type === "image") {
      return imageField(obj, f, onChange, wrap);
    } else {
      input = el("input", { type: f.type || "text" });
      input.value = obj[f.key] || "";
      input.addEventListener("input", function () { obj[f.key] = input.value; onChange(); });
    }
    wrap.appendChild(input);
    if (f.help) wrap.appendChild(el("span", { class: "help", text: f.help }));
    return wrap;
  }

  function resolveImg(p) { return /^(https?:|data:|\/)/.test(p) ? p : "../" + p; }
  function imageFileName(path) {
    var name = String(path || "").split(/[?#]/)[0].split("/").pop() || "";
    try { name = decodeURIComponent(name); } catch (e) {}
    return name.replace(/^\d{10,}-/, "");
  }
  function youtubeThumbnail(url) {
    try {
      var parsed = new URL(String(url || "").trim());
      var host = parsed.hostname.toLowerCase().replace(/^(www\.|m\.)/, "");
      var id = "";
      if (host === "youtu.be") id = parsed.pathname.split("/")[1] || "";
      else if (host === "youtube.com" || host === "youtube-nocookie.com") {
        var path = parsed.pathname.replace(/\/+$/, "");
        if (path === "/watch") id = parsed.searchParams.get("v") || "";
        else {
          var match = path.match(/^\/(?:embed|shorts|live)\/([a-z0-9_-]+)/i);
          if (match) id = match[1];
        }
      }
      return /^[a-z0-9_-]{11}$/i.test(id) ? "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" : "";
    } catch (e) { return ""; }
  }
  function isYoutubeThumbnail(url) {
    return /^https?:\/\/(?:i|img)\.ytimg\.com\/vi\/[a-z0-9_-]{11}\/(?:hqdefault|maxresdefault|sddefault)\.jpg(?:[?#].*)?$/i.test(String(url || ""));
  }

  function imageField(obj, f, onChange, wrap) {
    var thumb = el("img", { class: "thumb", alt: "" });
    function sync() { thumb.hidden = !obj[f.key]; if (obj[f.key]) thumb.src = resolveImg(obj[f.key]); }
    thumb.addEventListener("error", function () { thumb.hidden = true; });
    var text = el("input", { type: "text", placeholder: "assets/img/… or https://…" });
    text.value = obj[f.key] || "";
    text.addEventListener("input", function () {
      obj[f.key] = text.value;
      if (f.filenameKey) obj[f.filenameKey] = imageFileName(text.value);
      sync(); onChange();
    });
    var file = el("input", { type: "file", accept: "image/*", hidden: true });
    var up = el("button", { class: "abtn abtn-sm", type: "button", text: "Upload", onclick: function () { file.click(); } });
    file.addEventListener("change", function () {
      var f0 = file.files[0]; file.value = "";
      if (!f0) return;
      var cropped = f.cropAspect ? cropImage(f0, f.cropAspect) : Promise.resolve(f0);
      up.disabled = true; up.textContent = f.cropAspect ? "Preparing…" : "Uploading…";
      cropped.then(function (image) {
        if (!image) return null;
        up.textContent = "Uploading…";
        return uploadImage(image);
      }).then(function (path) {
        if (!path) return;
        obj[f.key] = path; text.value = path;
        if (f.filenameKey) obj[f.filenameKey] = f0.name;
        sync(); onChange();
        setStatus("Image uploaded to " + path + ". It goes live once GitHub Pages rebuilds.", "ok");
      }).catch(function (e) { setStatus(e.message, "err"); })
        .then(function () { up.disabled = false; up.textContent = "Upload"; });
    });
    wrap.appendChild(el("div", { class: "image-row" }, [thumb, text, up, file]));
    sync();
    wrap.setImageValue = function (value) {
      if (obj[f.key] === value) return;
      obj[f.key] = value;
      text.value = value || "";
      sync(); onChange();
    };
    if (f.help) wrap.appendChild(el("span", { class: "help", text: f.help }));
    return wrap;
  }

  function cropImage(file, aspect) {
    if (!/^image\//.test(file.type)) return Promise.reject(new Error("Please choose an image file."));
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var image = new Image();
      image.onload = function () {
        URL.revokeObjectURL(url);
        showCropDialog(image, aspect).then(function (blob) {
          if (!blob) return resolve(null);
          resolve(new File([blob], file.name.replace(/\.[^.]+$/, "") + "-cropped.jpg", { type: "image/jpeg" }));
        }).catch(reject);
      };
      image.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("Could not open this image."));
      };
      image.src = url;
    });
  }

  function showCropDialog(image, aspect) {
    return new Promise(function (resolve, reject) {
      var stageWidth = 720, stageHeight = stageWidth / aspect;
      var scale = Math.max(stageWidth / image.naturalWidth, stageHeight / image.naturalHeight);
      var zoom = 1, offsetX = (stageWidth - image.naturalWidth * scale) / 2;
      var offsetY = (stageHeight - image.naturalHeight * scale) / 2;
      var dialog = el("dialog", { class: "crop-dialog", "aria-labelledby": "crop-title" });
      var canvas = el("canvas", { class: "crop-canvas", width: stageWidth, height: stageHeight });
      var ctx = canvas.getContext("2d");
      var zoomInput = el("input", { type: "range", min: "1", max: "3", step: "0.01", value: "1", "aria-label": "Zoom crop" });
      var zoomValue = el("span", { class: "crop-zoom-value", text: "1×" });
      var settled = false;
      var dragging = false, pointerX = 0, pointerY = 0;

      function clampOffsets() {
        var width = image.naturalWidth * scale, height = image.naturalHeight * scale;
        offsetX = Math.min(0, Math.max(stageWidth - width, offsetX));
        offsetY = Math.min(0, Math.max(stageHeight - height, offsetY));
      }
      function draw() {
        ctx.clearRect(0, 0, stageWidth, stageHeight);
        ctx.drawImage(image, offsetX, offsetY, image.naturalWidth * scale, image.naturalHeight * scale);
      }
      function finish(blob) {
        if (settled) return;
        settled = true;
        dialog.close();
        dialog.remove();
        resolve(blob);
      }
      function fail(error) {
        if (settled) return;
        settled = true;
        dialog.close();
        dialog.remove();
        reject(error);
      }
      function updateZoom() {
        var centerX = (stageWidth / 2 - offsetX) / scale;
        var centerY = (stageHeight / 2 - offsetY) / scale;
        zoom = Number(zoomInput.value);
        scale = Math.max(stageWidth / image.naturalWidth, stageHeight / image.naturalHeight) * zoom;
        offsetX = stageWidth / 2 - centerX * scale;
        offsetY = stageHeight / 2 - centerY * scale;
        clampOffsets();
        zoomValue.textContent = zoom.toFixed(1).replace(/\.0$/, "") + "×";
        draw();
      }

      zoomInput.addEventListener("input", updateZoom);
      canvas.addEventListener("pointerdown", function (event) {
        dragging = true; pointerX = event.clientX; pointerY = event.clientY;
        canvas.setPointerCapture(event.pointerId);
      });
      canvas.addEventListener("pointermove", function (event) {
        if (!dragging) return;
        var rect = canvas.getBoundingClientRect();
        offsetX += (event.clientX - pointerX) * stageWidth / rect.width;
        offsetY += (event.clientY - pointerY) * stageHeight / rect.height;
        pointerX = event.clientX; pointerY = event.clientY;
        clampOffsets(); draw();
      });
      canvas.addEventListener("pointerup", function () { dragging = false; });
      canvas.addEventListener("pointercancel", function () { dragging = false; });

      dialog.appendChild(el("h2", { id: "crop-title", text: "Crop photo" }));
      dialog.appendChild(el("p", { class: "crop-help", text: "Drag the photo to adjust the frame, then zoom in if needed." }));
      dialog.appendChild(canvas);
      dialog.appendChild(el("label", { class: "crop-zoom" }, [
        el("span", { text: "Zoom" }), zoomInput, zoomValue
      ]));
      dialog.appendChild(el("div", { class: "crop-actions" }, [
        el("button", { class: "abtn", type: "button", text: "Cancel", onclick: function () { finish(null); } }),
        el("button", { class: "abtn abtn-primary", type: "button", text: "Use crop", onclick: function () {
          var output = document.createElement("canvas");
          output.width = 1200;
          output.height = Math.round(output.width / aspect);
          try {
            output.getContext("2d").drawImage(
              image,
              -offsetX / scale, -offsetY / scale, stageWidth / scale, stageHeight / scale,
              0, 0, output.width, output.height
            );
            output.toBlob(function (blob) {
              if (blob) finish(blob);
              else fail(new Error("Could not create the cropped image."));
            }, "image/jpeg", 0.92);
          } catch (error) { fail(error); }
        } })
      ]));
      dialog.addEventListener("cancel", function (event) { event.preventDefault(); finish(null); });
      document.body.appendChild(dialog);
      dialog.showModal();
      draw();
    });
  }

  /* ------------------------------ blocks ----------------------------- */
  function renderFields(container, obj, fields, cols, onChange) {
    var grid = el("div", { class: "fields" + (cols ? " cols" : "") });
    var rendered = {};
    fields.forEach(function (f) {
      rendered[f.key] = fieldEl(obj, f, onChange);
      grid.appendChild(rendered[f.key]);
    });
    if (rendered.url && rendered.image && rendered.image.setImageValue && rendered.type) {
      var urlInput = rendered.url.querySelector("input");
      var typeInput = rendered.type.querySelector("select");
      if (urlInput && typeInput) {
        function syncYoutubeThumbnail() {
          if (obj.type !== "video") return;
          var thumbnail = youtubeThumbnail(urlInput.value);
          var autoThumbnail = isYoutubeThumbnail(obj.image);
          if (thumbnail && (!obj.image || autoThumbnail)) rendered.image.setImageValue(thumbnail);
          else if (!thumbnail && autoThumbnail) rendered.image.setImageValue("");
        }
        urlInput.addEventListener("input", syncYoutubeThumbnail);
        typeInput.addEventListener("change", syncYoutubeThumbnail);
        syncYoutubeThumbnail();
      }
    }
    container.appendChild(grid);
  }

  function renderBlock(block) {
    var box = el("section", { class: "block" });
    if (block.title) box.appendChild(el("h2", { class: "block-title", text: block.title }));
    var key = block.path.join(".");

    if (block.kind === "object") {
      var obj = ensureAt(state.data, block.path, {});
      renderFields(box, obj, block.fields, block.cols, changed);
      return box;
    }

    var list = ensureAt(state.data, block.path, []);
    var items = el("div", { class: "items" });
    list.forEach(function (item, i) { items.appendChild(renderItem(block, list, item, i, key)); });
    box.appendChild(items);
    box.appendChild(el("div", { class: "add-row" }, el("button", {
      class: "abtn", type: "button", text: "+ Add",
      onclick: function () {
        list.push(JSON.parse(JSON.stringify(block.blank)));
        state.open[key + ":" + (list.length - 1)] = true;
        changed(); renderPanel();
      }
    })));
    return box;
  }

  function renderItem(block, list, item, i, key) {
    var okey = key + ":" + i;
    var summary = el("summary");
    var text = el("span", { class: "sum-text" });
    var badge = el("span", { class: "badge-current" });
    function paintSummary() {
      text.textContent = "";
      text.appendChild(document.createTextNode(block.itemTitle(item, i)));
      var sub = block.itemSub ? block.itemSub(item, i) : "";
      if (sub) text.appendChild(el("span", { class: "sum-sub", text: sub }));
      var b = block.itemBadge ? block.itemBadge(item) : "";
      badge.textContent = b; badge.hidden = !b;
    }
    summary.appendChild(text); summary.appendChild(badge);
    paintSummary();

    var d = el("details", { class: "item" });
    d.open = !!state.open[okey];
    d.addEventListener("toggle", function () { state.open[okey] = d.open; });
    d.appendChild(summary);

    var body = el("div", { class: "item-body" });
    function move(to) {
      if (to < 0 || to >= list.length) return;
      var t = list[i]; list[i] = list[to]; list[to] = t;
      state.open = {}; state.open[key + ":" + to] = true;
      changed(); renderPanel();
    }
    body.appendChild(el("div", { class: "item-tools" }, [
      el("button", { class: "abtn abtn-sm", type: "button", text: "↑ Up", disabled: i === 0, onclick: function () { move(i - 1); } }),
      el("button", { class: "abtn abtn-sm", type: "button", text: "↓ Down", disabled: i === list.length - 1, onclick: function () { move(i + 1); } }),
      el("button", { class: "abtn abtn-sm", type: "button", text: "Duplicate", onclick: function () {
        list.splice(i + 1, 0, JSON.parse(JSON.stringify(item)));
        state.open = {}; state.open[key + ":" + (i + 1)] = true; changed(); renderPanel();
      } }),
      el("button", { class: "abtn abtn-sm abtn-danger", type: "button", text: "Delete", onclick: function () {
        if (!confirm("Delete this item?")) return;
        list.splice(i, 1); state.open = {}; changed(); renderPanel();
      } })
    ]));
    renderFields(body, item, block.fields, block.cols, function () { paintSummary(); changed(); });
    d.appendChild(body);
    return d;
  }

  /* ------------------------------ GitHub ----------------------------- */
  function loadCfg() {
    var cfg = { owner: "MuhammadAuliaa", repo: "myPortfolio_v1", branch: "main", path: "data/site.json", token: "" };
    // On GitHub Pages the owner and repo can be read from the URL
    var m = location.hostname.match(/^([^.]+)\.github\.io$/i);
    if (m) {
      cfg.owner = m[1];
      var seg = location.pathname.split("/")[1];
      cfg.repo = seg && seg !== "admin" ? seg : m[1] + ".github.io";
    }
    try { Object.assign(cfg, JSON.parse(localStorage.getItem(CFG_KEY) || "{}")); } catch (e) {}
    return cfg;
  }
  function saveCfg(cfg) { try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) {} }

  function gh(cfg, method, path, body) {
    if (!cfg.token) return Promise.reject(new Error("Add your GitHub token in “GitHub setup” first."));
    var url = "https://api.github.com/repos/" + cfg.owner + "/" + cfg.repo + "/contents/" + path.split("/").map(encodeURIComponent).join("/");
    if (method === "GET") url += "?ref=" + encodeURIComponent(cfg.branch) + "&t=" + Date.now();
    return fetch(url, {
      method: method,
      headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + cfg.token, "X-GitHub-Api-Version": "2022-11-28" },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      if (r.status === 404 && method === "GET") return null;
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) {
        throw new Error("GitHub " + r.status + (j.message ? ": " + j.message : ""));
      });
      return r.json();
    });
  }
  function putFile(cfg, path, b64, message) {
    return gh(cfg, "GET", path).then(function (existing) {
      return gh(cfg, "PUT", path, { message: message, content: b64, branch: cfg.branch, sha: existing ? existing.sha : undefined });
    });
  }
  function textToB64(str) {
    var bytes = new TextEncoder().encode(str), bin = "";
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function uploadImage(file) {
    if (!/^image\//.test(file.type)) return Promise.reject(new Error("Please choose an image file."));
    if (file.size > 5 * 1024 * 1024) return Promise.reject(new Error("Image is larger than 5 MB."));
    if (state.local) {
      return localApi("upload?name=" + encodeURIComponent(file.name), file).then(function (r) { return r.path; });
    }
    var cfg = loadCfg();
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(String(r.result).split(",")[1]); };
      r.onerror = function () { reject(new Error("Could not read the file.")); };
      r.readAsDataURL(file);
    }).then(function (b64) {
      var safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
      var path = UPLOAD_DIR + "/" + Date.now() + "-" + safe;
      return putFile(cfg, path, b64, "Upload " + safe + " via admin").then(function () { return path; });
    });
  }

  // Talks to server.py (python3 server.py), which writes the files on disk
  function localApi(endpoint, body) {
    return fetch("../api/" + endpoint, {
      method: "POST",
      headers: { "X-Admin": "1", "Content-Type": typeof body === "string" ? "application/json" : "application/octet-stream" },
      body: body
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error(j.error || "Local save failed (" + r.status + ")");
        return j;
      });
    });
  }

  function save() {
    var btn = $("#btn-save");
    var json = serialize(state.data);
    if (!state.local) {
      if (!loadCfg().token) {
        state.section = "github"; renderNav(); renderPanel();
        setStatus("To save from the live site, add a GitHub token below first (one-time setup).", "err");
        return;
      }
      return saveToGitHub(btn, json);
    }
    btn.disabled = true; setStatus("Saving…");
    localApi("save", json).then(function () {
      state.published = json;
      try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      setStatus("Saved to data/site.json. Refresh the site to see it.", "ok");
    }).catch(function (e) { setStatus(e.message, "err"); })
      .then(function () { btn.disabled = false; });
  }

  function saveToGitHub(btn, json) {
    var cfg = loadCfg();
    btn.disabled = true; setStatus("Saving to GitHub…");
    putFile(cfg, cfg.path, textToB64(json), "Update site content via admin").then(function () {
      state.published = json;
      try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      setStatus("Saved. GitHub Pages usually needs about a minute to publish the change.", "ok");
    }).catch(function (e) { setStatus(e.message, "err"); })
      .then(function () { btn.disabled = false; });
  }

  function renderGithub() {
    var cfg = loadCfg();
    var box = el("div");
    box.appendChild(el("div", { class: "notice" }, [
      el("strong", { text: "Optional: only needed for the live site" }),
      el("p", { text: state.local ? "You're running server.py, so Save already writes to your local files and you can skip this page." : "You're on the hosted site, so Save commits to GitHub and needs this one-time setup." }),
      el("p", { text: "This site is static, so there is no server to store your edits. “Save to GitHub” commits data/site.json to your repository, and GitHub Pages then republishes the site. You need a personal access token for that." }),
      el("ol", {}, [
        el("li", { text: "On GitHub open Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token." }),
        el("li", { text: "Limit it to this one repository and give it Repository permissions → Contents: Read and write." }),
        el("li", { text: "Paste the token below. It is kept only in this browser's local storage; anyone without a token can open this page but cannot save." })
      ])
    ]));
    var fields = el("div", { class: "fields cols", style: "margin-top:1.5rem" });
    [["owner", "Owner (GitHub user)"], ["repo", "Repository"], ["branch", "Branch"], ["path", "Data file path"]].forEach(function (p) {
      var i = el("input", { type: "text" }); i.value = cfg[p[0]];
      i.addEventListener("input", function () { cfg[p[0]] = i.value.trim(); saveCfg(cfg); });
      fields.appendChild(el("label", { class: "field" }, [el("span", { text: p[1] }), i]));
    });
    var tok = el("input", { type: "password", autocomplete: "off", placeholder: "github_pat_…" }); tok.value = cfg.token;
    tok.addEventListener("input", function () { cfg.token = tok.value.trim(); saveCfg(cfg); });
    fields.appendChild(el("label", { class: "field wide" }, [el("span", { text: "Access token" }), tok]));
    box.appendChild(fields);
    box.appendChild(el("div", { class: "row-actions" }, [
      el("button", { class: "abtn", type: "button", text: "Test connection", onclick: function () {
        setStatus("Testing…");
        gh(cfg, "GET", cfg.path).then(function (r) {
          setStatus(r ? "Connected. Found " + cfg.path + " on " + cfg.branch + "." : "Connected, but " + cfg.path + " does not exist yet (it will be created on save).", "ok");
        }).catch(function (e) { setStatus(e.message, "err"); });
      } }),
      el("button", { class: "abtn abtn-danger", type: "button", text: "Forget token", onclick: function () {
        cfg.token = ""; saveCfg(cfg); tok.value = ""; setStatus("Token removed from this browser.", "ok");
      } })
    ]));
    return box;
  }

  /* ------------------------------ panel ------------------------------ */
  function renderNav() {
    var nav = $("#nav"); nav.textContent = "";
    SECTIONS.forEach(function (s) {
      if (s.special && state.local && location.hash !== "#github") return; // only needed on the hosted site
      nav.appendChild(el("button", {
        type: "button", text: s.title, "aria-current": String(s.id === state.section),
        onclick: function () { state.section = s.id; state.open = {}; location.hash = s.id; renderNav(); renderPanel(); panel.focus(); }
      }));
    });
  }
  function renderPanel() {
    var s = SECTIONS.filter(function (x) { return x.id === state.section; })[0] || SECTIONS[0];
    var y = window.scrollY;
    panel.textContent = "";
    panel.appendChild(el("h1", { text: s.title }));
    if (s.lead) panel.appendChild(el("p", { class: "lead", text: s.lead }));
    if (s.special) panel.appendChild(renderGithub());
    else s.blocks.forEach(function (b) { panel.appendChild(renderBlock(b)); });
    window.scrollTo(0, y);
  }

  /* ----------------------------- toolbar ----------------------------- */
  function download() {
    var blob = new Blob([serialize(state.data)], { type: "application/json" });
    var a = el("a", { href: URL.createObjectURL(blob), download: "site.json" });
    document.body.appendChild(a); a.click(); a.remove();
  }
  $("#btn-download").addEventListener("click", download);
  $("#btn-save").addEventListener("click", save);
  $("#btn-preview").addEventListener("click", function () {
    try { localStorage.setItem(DRAFT_KEY, serialize(state.data)); } catch (e) {}
    window.open("../index.html?preview=1", "_blank");
  });
  $("#btn-discard").addEventListener("click", function () {
    if (!isDirty() || !confirm("Discard all unsaved changes and go back to the published content?")) return;
    state.data = JSON.parse(state.published); state.open = {};
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
    renderPanel(); refreshStatus();
  });
  $("#btn-import").addEventListener("click", function () { $("#file-import").click(); });
  $("#file-import").addEventListener("change", function (e) {
    var f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    f.text().then(function (t) {
      var parsed = JSON.parse(t);
      if (!parsed || typeof parsed !== "object" || !parsed.profile) throw new Error("That file doesn't look like site data (missing “profile”).");
      state.data = parsed; state.open = {}; changed(); renderPanel();
      setStatus("Imported. Review the content, then save.", "dirty");
    }).catch(function (err) { setStatus("Import failed: " + err.message, "err"); });
  });
  window.addEventListener("beforeunload", function (e) { if (isDirty()) { e.preventDefault(); e.returnValue = ""; } });

  /* ------------------------------- boot ------------------------------ */
  fetch("../api/ping").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (ping) {
      state.local = !!(ping && ping.ok);
      $("#btn-save").textContent = state.local ? "Save" : "Save to GitHub";
      if (!state.local) setStatus("Hosted mode: Save commits data/site.json to GitHub. Add your token under “GitHub setup” once.", "dirty");
      return fetch(DATA_URL + "?t=" + Date.now());
    }).then(function (r) {
    if (!r.ok) throw new Error("Could not load " + DATA_URL + " (" + r.status + ").");
    return r.json();
  }).then(function (published) {
    state.published = serialize(published);
    var draft = null;
    try { draft = localStorage.getItem(DRAFT_KEY); } catch (e) {}
    state.data = published;
    if (draft && draft !== state.published) {
      try { state.data = JSON.parse(draft); setStatus("Restored your unsaved draft.", "dirty"); } catch (e) {}
    } else if (state.local) setStatus("Connected to the local server: Save writes to data/site.json.", "ok");
    else refreshStatus();
    var h = location.hash.slice(1);
    if (SECTIONS.some(function (s) { return s.id === h; })) state.section = h;
    renderNav(); renderPanel();
  }).catch(function (err) {
    panel.textContent = "";
    panel.appendChild(el("p", { text: err.message + " Open this page through a web server (for example python3 -m http.server), not as a local file." }));
  });
})();
