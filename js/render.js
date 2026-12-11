/* Renders the page content from data/site.json (see js/data.js). */
(function () {
  var CHEVRON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg>';
  var LINK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>';
  var MAIL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>';
  var SOCIALS = {
    youtube: { label: "Subscribe on YouTube", short: "YouTube", svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15V9l5.8 3z"/></svg>' },
    instagram: { label: "Follow on Instagram", short: "Instagram", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>' },
    linkedin: { label: "Connect on LinkedIn", short: "LinkedIn", svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.5 3A2 2 0 1 0 4.5 7 2 2 0 0 0 4.5 3zM2.5 9h4v12h-4zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.5c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21H9z"/></svg>' },
    github: { label: "Follow on GitHub", short: "GitHub", svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1-.02-1.96-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.56-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.79.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>' },
    x: { label: "Follow on X", short: "X", svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>' },
    tiktok: { label: "Follow on TikTok", short: "TikTok", svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.6 6.5a6.6 6.6 0 0 1-4-1.3v8.4a5.2 5.2 0 1 1-4.1-5.1v3.4a1.8 1.8 0 1 0 .7 1.4V2h3.4c.2 2.5 1.7 4.5 4 5.2z"/></svg>' },
    website: { label: "Visit website", short: "Website", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>' }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // Escapes first, then turns **bold** into <strong>
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"); }
  function safeUrl(u) {
    u = String(u || "").trim();
    return /^(javascript|data|vbscript):/i.test(u) ? "#" : u;
  }
  function fmtDate(iso) {
    var d = new Date(iso + "T00:00:00Z");
    return isNaN(d) ? iso : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  }
  function fmtMonth(m) {
    var d = new Date(m + "-01T00:00:00Z");
    return isNaN(d) ? m : d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
  }
  function period(job, sep) {
    var end = job.current ? "Present" : (job.end ? fmtMonth(job.end) : "");
    return [job.start ? fmtMonth(job.start) : "", end].filter(Boolean).join(sep || " – ");
  }
  function host(u) {
    try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return u; }
  }
  function $(sel) { return document.querySelector(sel); }
  function set(sel, html) { var el = $(sel); if (el) el.innerHTML = html; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function byDateDesc(a, b) { return String(b.date).localeCompare(String(a.date)); }
  function social(d, type) {
    return arr(d.profile.socials).filter(function (s) { return s.type === type; })[0];
  }

  function fillAvatar(el, d, alt) {
    if (!el) return;
    var img = document.createElement("img");
    img.src = safeUrl(d.profile.avatar);
    img.alt = alt || "";
    img.width = 128; img.height = 128;
    img.addEventListener("error", function () { img.replaceWith(document.createTextNode(d.profile.initials || "")); });
    el.textContent = "";
    el.appendChild(img);
  }

  function imageFileName(path) {
    var name = String(path || "").split(/[?#]/)[0].split("/").pop() || "";
    try { name = decodeURIComponent(name); } catch (e) {}
    return name.replace(/^\d{10,}-/, "");
  }

  function companyLogo(job) {
    var initials = job.logo || String(job.company || "").slice(0, 2).toUpperCase();
    var image = job.logoImage
      ? '<img src="' + esc(safeUrl(job.logoImage)) + '" alt="" onload="this.previousElementSibling.hidden=true" onerror="this.remove()">'
      : "";
    return '<span class="logo" aria-hidden="true"><span class="logo-text">' + esc(initials) + "</span>" + image + "</span>";
  }

  function renderCommon(d, page) {
    var names = document.querySelectorAll("[data-name]");
    [].forEach.call(names, function (n) { n.textContent = d.profile.name; });
    var year = $("#year"); if (year) year.textContent = new Date().getFullYear();
    fillAvatar($("#home-link"), d, "");
    var titles = { about: "About", writing: "Writing", projects: "Projects", experience: "Experience" };
    document.title = titles[page] ? titles[page] + " — " + d.profile.name : d.profile.name + " — " + d.profile.headline;
    [].forEach.call(document.querySelectorAll("[data-bind]"), function (el) {
      var path = el.getAttribute("data-bind").split(".");
      var v = d; path.forEach(function (k) { v = v && v[k]; });
      el.textContent = v == null ? "" : v;
    });
    if (window.Site.isPreview) {
      var bar = document.createElement("div");
      bar.className = "preview-bar";
      bar.innerHTML = 'Previewing your unsaved draft · <a href="?preview=0">Exit preview</a> · <a href="admin/">Back to admin</a>';
      document.body.appendChild(bar);
    }
  }

  function isVideo(item) { return item.type === "video"; }
  function contentUrl(item) {
    if (!isVideo(item)) return postUrl(item);
    return /^https?:\/\//i.test(String(item.url || "").trim()) ? safeUrl(item.url) : "";
  }
  function contentTarget(item) { return isVideo(item) ? ' target="_blank" rel="noopener noreferrer"' : ""; }
  function contentTitle(item) {
    var title = esc(item.title), url = contentUrl(item);
    return "<h2>" + (url ? '<a href="' + esc(url) + '"' + contentTarget(item) + ">" + title + "</a>" : title) + "</h2>";
  }
  function viewPost(label, href, external) {
    return '<a class="view" href="' + esc(href) + '"' + (external ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" +
      esc(label) + " " + CHEVRON + "</a>";
  }
  function contentView(item) {
    var url = contentUrl(item);
    return url
      ? viewPost(isVideo(item) ? "Watch video" : "View post", url, isVideo(item))
      : '<span class="view view-unavailable">Add a video URL in Admin</span>';
  }

  function slugify(t) { return String(t || "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60); }
  function slugOf(a) { return a.slug || slugify(a.title); }
  function postUrl(a) { return "post.html?p=" + encodeURIComponent(slugOf(a)); }

  /* Small, safe Markdown subset: headings, paragraphs, lists, quotes, code, images (with "caption"), links, bold, italic */
  function inline(src, linkClass) {
    var codes = [];
    var s = String(src).replace(/`([^`]+)`/g, function (m, c) { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) {
      var href = safeUrl(u), ext = /^https?:/i.test(href);
      return '<a' + (linkClass ? ' class="' + esc(linkClass) + '"' : "") + ' href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + t + "</a>";
    });
    s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, "$1<em>$2</em>");
    return s.replace(/ {2}\n/g, "<br>").replace(/\u0000(\d+)\u0000/g, function (m, i) { return "<code>" + esc(codes[i]) + "</code>"; });
  }
  function markdown(src) {
    var lines = String(src || "").replace(/\r\n?/g, "\n").split("\n"), out = [], i = 0;
    function special(l) { return /^(```|#{1,4} |> |[-*] |\d+\. |!\[.*\]\(.*\)\s*$|---\s*$)/.test(l); }
    while (i < lines.length) {
      var l = lines[i], m;
      if (!l.trim()) { i++; continue; }
      if (/^```/.test(l)) {
        var code = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
        i++; out.push("<pre><code>" + esc(code.join("\n")) + "</code></pre>"); continue;
      }
      if ((m = l.match(/^(#{1,4}) (.+)/))) { out.push("<h" + (m[1].length === 1 ? 2 : m[1].length) + ">" + inline(m[2]) + "</h" + (m[1].length === 1 ? 2 : m[1].length) + ">"); i++; continue; }
      if (/^---\s*$/.test(l)) { out.push("<hr>"); i++; continue; }
      if ((m = l.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)\s*$/))) {
        out.push('<figure><img src="' + esc(safeUrl(m[2])) + '" alt="' + esc(m[1]) + '" loading="lazy">' + (m[3] ? "<figcaption>" + esc(m[3]) + "</figcaption>" : "") + "</figure>");
        i++; continue;
      }
      if (/^> /.test(l)) {
        var q = []; while (i < lines.length && /^> /.test(lines[i])) q.push(lines[i++].slice(2));
        out.push("<blockquote><p>" + inline(q.join("\n")) + "</p></blockquote>"); continue;
      }
      if (/^([-*] |\d+\. )/.test(l)) {
        var ordered = /^\d+\. /.test(l), items = [];
        while (i < lines.length && /^([-*] |\d+\. )/.test(lines[i])) items.push(lines[i++].replace(/^([-*] |\d+\. )/, ""));
        var tag = ordered ? "ol" : "ul";
        out.push("<" + tag + ">" + items.map(function (t) { return "<li>" + inline(t) + "</li>"; }).join("") + "</" + tag + ">"); continue;
      }
      var para = [];
      while (i < lines.length && lines[i].trim() && (!special(lines[i]) || !para.length)) para.push(lines[i++]);
      out.push("<p>" + inline(para.join("\n")) + "</p>");
    }
    return out.join("\n");
  }

  var pages = {
    home: function (d) {
      fillAvatar($("#hero-avatar"), d, d.profile.name);
      set("#hero-intro", inline(d.profile.intro, "link-underline"));
      set("#socials", arr(d.profile.socials).map(function (s) {
        var m = SOCIALS[s.type] || SOCIALS.website;
        return '<a href="' + esc(safeUrl(s.url)) + '" aria-label="' + esc(m.short) + '" target="_blank" rel="noopener">' + m.svg + "</a>";
      }).join(""));

      set("#strip", arr(d.strip).map(function (p) {
        var filename = p.filename || imageFileName(p.image) || p.label || "Photo";
        var detailsLabel = filename + (p.caption ? ". " + p.caption : "");
        var image = p.image
          ? '<img src="' + esc(safeUrl(p.image)) + '" alt="" draggable="false" onerror="this.hidden=true;this.nextElementSibling.hidden=false">'
          : "";
        return '<button class="photo" type="button" aria-pressed="false" aria-label="Show photo details: ' + esc(detailsLabel) +
          '" data-file-name="' + esc(filename) + '" data-photo-caption="' + esc(p.caption) + '">' +
          '<span class="photo-inner"><span class="photo-face photo-front" aria-hidden="true">' + image +
          '<span class="placeholder"' + (p.image ? " hidden" : "") + ">" + esc(p.label || filename) + "</span></span>" +
          '<span class="photo-face photo-back" aria-hidden="true"><span class="photo-filename">' + esc(filename) +
          '</span><span class="photo-caption">' + esc(p.caption) + "</span></span></span></button>";
      }).join(""));

      set("#latest", arr(d.articles).slice().sort(byDateDesc).slice(0, 3).map(function (a) {
        var video = isVideo(a), url = video ? contentUrl(a) : postUrl(a);
        var title = url
          ? '<a href="' + esc(url) + '"' + (video ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + esc(a.title) + "</a>"
          : esc(a.title);
        return '<article class="entry' + (video ? " video-entry" : "") + '">' +
          (video && a.image ? '<div class="entry-thumb"><img src="' + esc(safeUrl(a.image)) + '" alt="" loading="lazy" onerror="this.parentNode.remove()"></div>' : "") +
          '<time datetime="' + esc(a.date) + '">' + esc(fmtDate(a.date)) + "</time>" +
          (video ? '<span class="meta">Video</span>' : "") +
          "<h3>" + title + "</h3>" +
          (a.summary ? "<p>" + esc(a.summary) + "</p>" : "") + contentView(a) + "</article>";
      }).join(""));

      var form = $("#contact-form");
      if (form) form.action = "mailto:" + d.profile.email;

      var current = arr(d.work).filter(function (j) { return j.current; });
      var linkedin = social(d, "linkedin");
      var body = current.length ? '<ul class="work">' + current.map(function (j) {
        return "<li>" + companyLogo(j) + "<dl>" +
          '<dt>Company</dt><dd class="company">' + esc(j.company) + "</dd>" +
          '<dt>Role</dt><dd class="role">' + esc(j.role) + "</dd>" +
          '<dt>Date</dt><dd class="date">' + esc(period(j, " — ")) + "</dd></dl></li>";
      }).join("") + "</ul>" : '<p class="note">Not on a full-time role right now, and open to new opportunities.</p>';
      set("#work-card", '<h2 class="card-title"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="12" rx="3"/><path d="M9 7V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1M3 13h18"/></svg>Work</h2>' + body +
        (linkedin ? '<a class="btn btn-block" href="' + esc(safeUrl(linkedin.url)) + '" target="_blank" rel="noopener">View LinkedIn</a>' : ""));
    },

    post: function (d) {
      var slug = new URLSearchParams(location.search).get("p");
      var a = arr(d.articles).filter(function (x) { return !isVideo(x) && slugOf(x) === slug; })[0];
      var box = $("#post");
      if (!a) {
        document.title = "Post not found — " + d.profile.name;
        box.innerHTML = '<h1>Post not found.</h1><p class="post-lead">That post doesn\'t exist (anymore). <a class="link-underline" href="writing.html">Browse all writing</a>.</p>';
        return;
      }
      document.title = a.title + " — " + d.profile.name;
      var original = a.url && a.url !== "#" ? '<p class="post-original"><a class="btn btn-block" href="' + esc(safeUrl(a.url)) + '" target="_blank" rel="noopener">Read the original on ' + esc(host(a.url)) + "</a></p>" : "";
      box.innerHTML = '<time class="post-date" datetime="' + esc(a.date) + '">' + esc(fmtDate(a.date)) + "</time>" +
        "<h1>" + esc(a.title) + "</h1>" +
        '<div class="post-body">' + (a.body ? markdown(a.body) : "<p>" + esc(a.summary) + "</p>") + "</div>" + original +
        '<p class="all-link"><a class="view" href="writing.html">All writing ' + CHEVRON + "</a></p>";
    },

    writing: function (d) {
      var p = d.pages.writing;
      set("#page-title", esc(p.title));
      set("#page-intro", esc(p.intro));
      var filters = [["all", "All"], ["article", "Articles"], ["video", "Videos"]];
      var selected = new URLSearchParams(location.search).get("type");
      if (filters.slice(1).every(function (f) { return f[0] !== selected; })) selected = "all";
      set("#writing-filters", filters.map(function (f) {
        var href = f[0] === "all" ? "writing.html" : "writing.html?type=" + encodeURIComponent(f[0]);
        return '<a class="writing-filter' + (f[0] === selected ? " active" : "") + '" href="' + href + '"' +
          (f[0] === selected ? ' aria-current="page"' : "") + ">" + esc(f[1]) + "</a>";
      }).join(""));

      var list = arr(d.articles).filter(function (a) {
        return selected === "all" || (selected === "video" ? isVideo(a) : !isVideo(a));
      }).slice().sort(byDateDesc);
      var featured = list.slice(0, 3);
      set("#featured", featured.map(function (a) {
        var video = isVideo(a);
        var thumb = a.image
          ? '<img src="' + esc(safeUrl(a.image)) + '" alt="" loading="lazy" onerror="this.remove()">'
          : '<span class="post-thumb-empty">' + (video ? "Video" : "Article") + "</span>";
        return '<article class="post-card fade' + (video ? " video-card" : "") + '" data-type="' +
          (video ? "video" : "article") + '"><div class="post-thumb">' + thumb +
          (video ? '<span class="video-play" aria-hidden="true"></span>' : "") + "</div>" +
          contentTitle(a) +
          '<time datetime="' + esc(a.date) + '">' + esc(fmtDate(a.date)) + "</time>" +
          contentView(a) + "</article>";
      }).join(""));
      var rest = list.slice(3);
      set("#post-list", rest.map(function (a) {
        var video = isVideo(a);
        return '<article class="post-row fade' + (video ? " video-row" : "") + '"><time datetime="' + esc(a.date) + '">' +
          esc(fmtDate(a.date)) + "</time><div>" + contentTitle(a) +
          "<p>" + esc(a.summary) + "</p>" + contentView(a) + "</div></article>";
      }).join(""));
      var featuredEl = $("#featured"), pl = $("#post-list"), empty = $("#writing-empty");
      if (featuredEl) featuredEl.hidden = !featured.length;
      if (pl) pl.hidden = !rest.length;
      if (empty) {
        empty.textContent = list.length ? "" : (selected === "video" ? "No videos yet. Add a video in Admin > Writing." : "No writing to show yet.");
        empty.hidden = !!list.length;
      }
    },

    about: function (d) {
      var p = d.pages.about;
      set("#page-title", esc(p.title));
      set("#about-paragraphs", arr(p.paragraphs).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join(""));
      var ph = $("#about-photo");
      if (ph) {
        var img = document.createElement("img");
        img.src = safeUrl(p.photo || d.profile.avatar);
        img.alt = "Portrait of " + d.profile.name;
        img.addEventListener("error", function () { img.replaceWith(document.createTextNode(d.profile.initials || "")); });
        ph.textContent = ""; ph.appendChild(img);
      }
      set("#contact-links", arr(d.profile.socials).map(function (s) {
        var m = SOCIALS[s.type] || SOCIALS.website;
        return '<a href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener">' + m.svg + esc(m.label) + "</a>";
      }).join("") + "<hr>" + '<a href="mailto:' + esc(d.profile.email) + '">' + MAIL_ICON + esc(d.profile.email) + "</a>");
      set("#skills", arr(d.skills).map(function (g) {
        return '<p class="group-label">' + esc(g.group) + '</p><ul class="chips tight">' +
          arr(g.items).map(function (i) { return '<li class="chip">' + esc(i) + "</li>"; }).join("") + "</ul>";
      }).join(""));
    },

    projects: function (d) {
      var p = d.pages.projects;
      set("#page-title", esc(p.title));
      var gh = social(d, "github");
      set("#page-intro", esc(p.intro) + (gh ? ' More of my code is on <a class="link-underline" href="' + esc(safeUrl(gh.url)) + '" target="_blank" rel="noopener">GitHub</a>.' : ""));
      var cats = arr(d.categories);
      set("#filters", '<button class="filter" type="button" data-filter="all" aria-pressed="true">All</button>' +
        cats.map(function (c) { return '<button class="filter" type="button" data-filter="' + esc(c.id) + '" aria-pressed="false">' + esc(c.label) + "</button>"; }).join(""));
      set("#projects-grid", arr(d.projects).map(function (x) {
        var iconImage = x.iconImage
          ? '<img src="' + esc(safeUrl(x.iconImage)) + '" alt="" onload="this.previousElementSibling.hidden=true" onerror="this.remove()">'
          : "";
        return '<article class="proj fade" data-category="' + esc(x.category) + '"><div class="proj-icon" aria-hidden="true"><span>' + esc(x.icon) + "</span>" + iconImage + "</div>" +
          '<h2><a href="' + esc(safeUrl(x.url)) + '" target="_blank" rel="noopener">' + esc(x.title) + "</a></h2>" +
          "<p>" + esc(x.summary) + '</p><p class="site">' + LINK_ICON + esc(host(x.url)) + "</p></article>";
      }).join(""));

      var buttons = document.querySelectorAll(".filter");
      var cards = document.querySelectorAll(".proj");
      [].forEach.call(buttons, function (btn) {
        btn.addEventListener("click", function () {
          var f = btn.dataset.filter;
          [].forEach.call(buttons, function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
          [].forEach.call(cards, function (c) { c.hidden = f !== "all" && c.dataset.category !== f; });
        });
      });
    },

    experience: function (d) {
      var p = d.pages.experience;
      set("#page-title", esc(p.title));
      set("#page-intro", esc(p.intro));
      set("#work-timeline", arr(d.work).map(function (j) {
        var place = [j.company, j.location].filter(Boolean).join(", ");
        var meta = [j.role, j.type, j.duration].filter(Boolean).join(" · ");
        return '<article class="job fade"><div class="job-head"><div class="job-company">' + companyLogo(j) + "<h3>" + esc(place) +
          '</h3></div><span class="date">' + esc(period(j)) + "</span></div>" +
          '<p class="role">' + esc(meta) + "</p>" +
          (arr(j.bullets).length ? "<ul>" + arr(j.bullets).map(function (b) { return "<li>" + rich(b) + "</li>"; }).join("") + "</ul>" : "") + "</article>";
      }).join(""));
      set("#education", arr(d.education).map(function (e) {
        return '<article class="job fade"><div class="job-head"><h3>' + esc(e.school) + '</h3><span class="date">' + esc(e.period) + "</span></div>" +
          '<p class="role">' + esc([e.degree, e.detail].filter(Boolean).join(" · ")) + "</p></article>";
      }).join(""));
      function minis(list) {
        return arr(list).map(function (m) {
          return '<div class="mini fade"><p class="date">' + esc(m.date) + "</p><h4>" + esc(m.title) + "</h4><p>" + esc(m.detail) + "</p></div>";
        }).join("");
      }
      set("#awards", minis(d.awards));
      set("#certifications", minis(d.certifications));
    }
  };

  window.Site.ready = window.Site.ready.then(function (d) {
    var page = document.body.dataset.page;
    renderCommon(d, page);
    if (pages[page]) pages[page](d);
    return d;
  }).catch(function (err) {
    console.error(err);
    var main = document.getElementById("main");
    if (main) main.innerHTML = '<div class="container page-hero"><h1>Content failed to load.</h1><p>' + esc(err.message) +
      ' Open the site through a web server (for example <code>python3 -m http.server</code>) rather than as a local file.</p></div>';
  });
})();
