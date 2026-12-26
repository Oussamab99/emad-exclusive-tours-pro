/* Emad Tours — Pro · interactions + AI assistant */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "212624230915"; // owner's number
  var WA_GREETING = "Hello Emad Tours! I'd like to plan a trip in Morocco.";
  function waLink(text) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text || WA_GREETING);
  }

  /* ---------- Sticky header ---------- */
  var header = document.getElementById("siteHeader");
  function onScrollHeader() {
    if (window.scrollY > 40) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById("navToggle");
  var menu = document.getElementById("mobileMenu");
  function closeMenu() {
    menu.classList.remove("open");
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    document.body.style.overflow = "";
  }
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("menu-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
    menu.addEventListener("click", function (e) {
      if (e.target === menu || e.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Back to top ---------- */
  var toTop = document.getElementById("toTop");
  if (toTop) {
    window.addEventListener("scroll", function () {
      toTop.classList.toggle("show", window.scrollY > 600);
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Photo galleries (Agafay package + Transportation) ---------- */
  document.querySelectorAll("[data-gallery]").forEach(function (root) {
    var main = root.querySelector("[data-gallery-main]");
    var titleEl = root.querySelector("[data-gallery-title]");
    var subEl = root.querySelector("[data-gallery-sub]");
    var buttons = root.querySelectorAll("[data-gallery-thumbs] button");
    if (!main || !buttons.length) return;
    main.style.transition = "opacity 0.25s ease";
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        main.style.opacity = "0";
        setTimeout(function () {
          main.src = btn.getAttribute("data-src");
          main.style.opacity = "1";
        }, 160);
        if (titleEl && btn.getAttribute("data-title")) titleEl.textContent = btn.getAttribute("data-title");
        if (subEl && btn.getAttribute("data-sub")) subEl.textContent = btn.getAttribute("data-sub");
        buttons.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
      });
    });
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    if (!q || !a) return;
    q.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(function (other) {
        other.classList.remove("open");
        other.querySelector(".faq-a").style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });

  /* ---------- Booking form -> WhatsApp ---------- */
  var form = document.getElementById("bookingForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = function (id) {
        var el = document.getElementById(id);
        return el ? el.value.trim() : "";
      };
      var required = [
        { id: "fName", label: "Full Name" },
        { id: "fPhone", label: "Phone" },
        { id: "fService", label: "Service" },
        { id: "fMsg", label: "Message" }
      ];
      for (var i = 0; i < required.length; i++) {
        if (!val(required[i].id)) {
          var el = document.getElementById(required[i].id);
          el.focus();
          el.style.borderColor = "#b4502b";
          setTimeout(function (node) { return function () { node.style.borderColor = ""; }; }(el), 1800);
          return;
        }
      }
      var lines = [
        "Hello Emad Tours!",
        "",
        "*New booking request*",
        "Name: " + val("fName"),
        "Phone: " + val("fPhone")
      ];
      if (val("fEmail")) lines.push("Email: " + val("fEmail"));
      lines.push("Service: " + val("fService"));
      if (val("fDest")) lines.push("Destination: " + val("fDest"));
      if (val("fDate")) lines.push("Travel date: " + val("fDate"));
      if (val("fTravelers")) lines.push("Travelers: " + val("fTravelers"));
      lines.push("", "Message: " + val("fMsg"));
      window.open(waLink(lines.join("\n")), "_blank", "noopener");
    });
  }

  /* ---------- Active nav link ---------- */
  var links = document.querySelectorAll(".nav a");
  var path = location.pathname.split("/").pop() || "index.html";
  links.forEach(function (a) {
    var href = a.getAttribute("href") || "";
    if (href.indexOf("#") === -1 && href === path) a.style.color = "var(--gold)";
  });

  /* ---------- Year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ============================================================
     AI TRAVEL ASSISTANT
     Answers questions about excursions, transfers and prices.
     Unknown questions hand off gracefully to WhatsApp.
     ============================================================ */
  var KB = [
    {
      k: ["hello", "hi ", " hi", "hey", "salam", "bonjour", "hola", "good morning", "good evening", "good afternoon"],
      a: "Salam! I'm the Emad Tours assistant. Ask me about tours, desert trips, transfers or prices — or tap a question below."
    },
    {
      k: ["agafay", "quad", "camel", "desert dinner"],
      a: "Agafay Desert Adventure: quad biking, a camel ride at sunset and a traditional Moroccan dinner — with private transport from Marrakech included. Message us on WhatsApp for current prices and availability.",
      wa: "I'm interested in the Agafay Desert Adventure package. Is it available?"
    },
    {
      k: ["sahara", "merzouga", "dune", "desert camp", "desert trip", "stargaz"],
      a: "Sahara trips to Merzouga run 2 to 4 days: camel trekking, a night in a desert camp under the stars and sunrises over the dunes. Price depends on your group and season — message us and you'll have a quote within minutes.",
      wa: "I'd like a quote for a Sahara desert trip to Merzouga."
    },
    {
      k: ["airport", "transfer", "menara", "pick up", "pickup", "pick-up", "flight"],
      a: "Airport transfers at Marrakech Menara: we greet you with a name sign, help with luggage and drive you straight to your hotel or riad — any flight, day or night, fixed price confirmed before you land.",
      wa: "I need an airport transfer in Marrakech."
    },
    {
      k: ["driver", "chauffeur"],
      a: "Our private drivers are professional and available half-day or full-day — perfect for city days, valley trips or long routes across Morocco.",
      wa: "I'd like to book a private driver."
    },
    {
      k: ["price", "cost", "how much", "tarif", "prix", "budget", "expensive", "cheap", "fee"],
      a: "Prices depend on the trip: transfers are fixed per route and packages are quoted by group size and season. Tell me your plan and we'll send an exact price on WhatsApp.",
      wa: "Could you send me a price quote for my trip?"
    },
    {
      k: ["book", "reserv", "availability", "available", "confirm"],
      a: "Booking is simple: tap the green button below, your message opens in WhatsApp, press send — we confirm availability and price within minutes, 24/7.",
      wa: "Hello! I'd like to book a tour or transfer."
    },
    {
      k: ["marrakech", "medina", "souk", "city tour", "jamaa", "jemaa", "majorelle", "bahia"],
      a: "Marrakech city tours cover the medina souks, Bahia Palace, Jemaa el-Fnaa and hidden riads — half-day or full-day, with a guide who knows every corner.",
      wa: "I'd like to book a Marrakech city tour."
    },
    {
      k: ["atlas", "ourika", "berber", "waterfall", "imlil", "oukaimeden"],
      a: "Atlas Mountains excursions include the Ourika Valley waterfalls, Imlil Berber villages and the Oukaïmeden slopes — a refreshing day trip from Marrakech.",
      wa: "I'd like an Atlas Mountains excursion."
    },
    {
      k: ["essaouira", "coast", "beach", "atlantic"],
      a: "Essaouira day trips: the historic medina, fresh seafood by the port, wide beaches and a relaxed Atlantic breeze — about 2.5 hours from Marrakech.",
      wa: "I'd like to book an Essaouira day trip."
    },
    {
      k: ["ouarzazate", "ait ben", "kasbah", "movie", "film"],
      a: "Ouarzazate and Aït Ben Haddou: ancient kasbahs, desert landscapes and famous movie locations — the gateway to the Sahara, on a comfortable full-day route.",
      wa: "I'd like to book the Ouarzazate & Aït Ben Haddou tour."
    },
    {
      k: ["contact", "phone", "number", "email", "whatsapp", "call"],
      a: "Reach us any time on WhatsApp or by phone at +212 624-230915, or email imadhabiballah06@gmail.com — we answer in minutes."
    },
    {
      k: ["language", "speak", "english", "french", "francais", "spanish", "arabic"],
      a: "Just message us on WhatsApp — we reply within minutes, day or night, whatever the question."
    },
    {
      k: ["payment", "pay", "cash", "card", "credit", "deposit"],
      a: "Payment is simple and safe: cash on the day or bank transfer — we confirm everything with you on WhatsApp before the trip. No hidden fees."
    },
    {
      k: ["cancel", "flexible", "change", "reschedul", "refund"],
      a: "Plans change and we adapt — no rigid schedules, no hidden fees. Reschedule or adjust your itinerary any time before or during the trip."
    },
    {
      k: ["kid", "child", "family", "baby", "infant"],
      a: "Families are very welcome — child seats on request, easy pacing and activities kids love, like camels and quads. Tell us the ages and we'll adapt the plan."
    },
    {
      k: ["vehicle", "car", "van", "minibus", "air conditioning", "comfort"],
      a: "You'll travel in modern, air-conditioned vehicles — comfortable cars for couples and spacious vans for groups, always with a professional driver."
    },
    {
      k: ["hour", "open", "24/7", "night", "late", "time"],
      a: "We're reachable 24/7. Flight landing at 2 AM? We'll be there. Message any time, day or night."
    },
    {
      k: ["custom", "tailor", "itinerary", "multi-day", "multi day", "my own", "private tour"],
      a: "Tell us what inspires you — cities, desert, coast or mountains — and we'll design a private itinerary around your dates, pace and budget.",
      wa: "I'd like to plan a customized private tour in Morocco."
    },
    {
      k: ["food", "eat", "lunch", "dinner", "tagine", "restaurant", "tea"],
      a: "Expect real Moroccan flavors — tagine, fresh bread, mint tea and desert dinners under the stars. We know the best local spots for every budget."
    },
    {
      k: ["where", "based", "location", "address"],
      a: "We're based in Marrakech and operate across all of Morocco — from Tangier to the Sahara. Your journey starts at your door."
    }
  ];

  var DEFAULT_CHIPS = ["Agafay Desert", "Sahara trips", "Airport transfer", "Prices", "Plan a custom tour"];
  var FALLBACKS = [
    "I'm not sure about that one — but the team knows every trip in detail and answers within minutes on WhatsApp.",
    "I couldn't find that in my notes. The fastest answer comes straight from Emad on WhatsApp — day or night."
  ];

  var launcher = document.getElementById("chatLauncher");
  var panel = document.getElementById("chatPanel");
  var closeBtn = document.getElementById("chatClose");
  var body = document.getElementById("chatBody");
  var chipsBox = document.getElementById("chatChips");
  var chatForm = document.getElementById("chatForm");
  var input = document.getElementById("chatInput");
  var greeted = false;
  var fallbackCount = 0;

  // --- Mobile keyboard: anchor floating UI to the *visual* viewport ---
  // iOS does not resize the layout viewport when the on-screen keyboard opens;
  // it only pans the visual viewport, so fixed panels drift behind the keyboard.
  // We expose the visible height as --vvh (used by the chat panel), lift the
  // panel just above the keyboard, and flag the state with body.kb-open.
  if (window.visualViewport) {
    var vv = window.visualViewport;
    var kbLift = null; // frozen lift for the whole typing session
    var syncViewport = function () {
      var vvH = Math.round(vv.height);
      var kb = Math.max(0, window.innerHeight - (vvH + Math.round(vv.offsetTop)));
      // iOS can pan *and* shrink the visual viewport at the same time while the
      // user drags, which over-counts the keyboard height and lifts the chat
      // panel far above the keyboard, detaching its input row over page content.
      // No phone keyboard is taller than ~45% of the screen, so clamp the lift.
      kb = Math.min(kb, Math.round(window.innerHeight * 0.45));
      var open = kb > 60;
      document.documentElement.style.setProperty("--vvh", vvH + "px");
      document.body.classList.toggle("kb-open", open);
      if (panel) {
        if (open) {
          // Freeze the lift until the keyboard closes: iOS keeps nudging the
          // visual viewport mid-typing (autofill bar, pan), which used to move
          // the input row around under the user's fingers.
          if (kbLift === null) kbLift = kb + 10;
          panel.style.bottom = kbLift + "px";
        } else {
          kbLift = null;
          panel.style.bottom = "";
        }
      }
    };
    vv.addEventListener("resize", syncViewport);
    vv.addEventListener("scroll", syncViewport);
    window.addEventListener("orientationchange", syncViewport);
    syncViewport();
  }

  function scrollBottom() {
    body.scrollTop = body.scrollHeight;
  }

  function addMsg(text, who, waText) {
    var div = document.createElement("div");
    div.className = "msg msg--" + who;
    div.textContent = text;
    body.appendChild(div);
    if (waText) {
      var a = document.createElement("a");
      a.className = "msg--wa";
      a.href = waLink(waText);
      a.target = "_blank";
      a.rel = "noopener";
      a.innerHTML = '<svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.025-.52-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg> Continue on WhatsApp';
      div.appendChild(document.createElement("br"));
      div.appendChild(a);
    }
    scrollBottom();
  }

  function showChips(list) {
    chipsBox.innerHTML = "";
    list.forEach(function (label) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chat-chip";
      b.textContent = label;
      b.addEventListener("click", function () { send(label); });
      chipsBox.appendChild(b);
    });
  }

  function answer(raw) {
    var text = " " + raw.toLowerCase().replace(/[!?.,;:"']/g, " ") + " ";
    var best = null;
    var bestScore = 0;
    KB.forEach(function (item) {
      var score = 0;
      item.k.forEach(function (kw) {
        if (text.indexOf(kw) !== -1) score += kw.length > 4 ? 2 : 1;
      });
      if (score > bestScore) { bestScore = score; best = item; }
    });
    setTimeout(function () {
      document.querySelectorAll(".typing").forEach(function (t) { t.remove(); });
      if (best) {
        fallbackCount = 0;
        addMsg(best.a, "bot", best.wa);
      } else {
        addMsg(FALLBACKS[Math.min(fallbackCount, FALLBACKS.length - 1)], "bot",
          fallbackCount >= 1 ? "Hello! I have a question about your tours." : null);
        fallbackCount++;
        if (fallbackCount >= 2) {
          addMsg("Prefer a human right away? Call +212 624-230915 — day or night.", "bot");
        }
      }
    }, 650 + Math.random() * 450);
  }

  function showTyping() {
    var t = document.createElement("div");
    t.className = "typing";
    t.innerHTML = "<i></i><i></i><i></i>";
    body.appendChild(t);
    scrollBottom();
  }

  function send(raw) {
    var text = (raw || "").trim();
    if (!text) return;
    addMsg(text, "user");
    input.value = "";
    showTyping();
    answer(text);
  }

  function openChat() {
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    launcher.setAttribute("aria-expanded", "true");
    document.body.classList.add("chat-open");
    if (!greeted) {
      greeted = true;
      showTyping();
      setTimeout(function () {
        document.querySelectorAll(".typing").forEach(function (t) { t.remove(); });
        addMsg("Salam, welcome to Emad Tours! I can help with tours, desert trips, transfers and prices. What's your plan?", "bot");
        showChips(DEFAULT_CHIPS);
      }, 700);
    }
    // Auto-focusing pops the keyboard over the still-animating panel on phones
    // and breaks the layout while it opens — let touch users tap the field
    // themselves; keep the convenience autofocus on desktop only.
    var isTouch = (window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches) || "ontouchstart" in window;
    if (!isTouch) setTimeout(function () { input.focus(); }, 250);
  }

  function closeChat() {
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    launcher.setAttribute("aria-expanded", "false");
    document.body.classList.remove("chat-open");
  }

  if (launcher && panel) {
    launcher.addEventListener("click", function () {
      panel.classList.contains("open") ? closeChat() : openChat();
    });
    closeBtn.addEventListener("click", closeChat);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel.classList.contains("open")) closeChat();
    });
    chatForm.addEventListener("submit", function (e) {
      e.preventDefault();
      send(input.value);
    });
  }
})();
