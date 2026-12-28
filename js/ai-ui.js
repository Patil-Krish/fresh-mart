/* ============================================================
   FreshMart AI UI Layer (ai-ui.js)
   Renders Floating FreshBot Chat, Voice Assistant, Speech Synthesis,
   Nutrition Tracker, and AI Recommendation Sections.
   ============================================================ */

(function () {
  "use strict";

  let isSpeechEnabled = false;
  let synth = window.speechSynthesis;

  document.addEventListener("DOMContentLoaded", initAIUI);

  function initAIUI() {
    injectAIChatbot();
  }

  function injectAIChatbot() {
    if (document.getElementById("freshbot-widget")) return;

    const widget = document.createElement("div");
    widget.id = "freshbot-widget";
    widget.innerHTML = `
      <!-- Prominent Modern Floating Trigger Button with Help Label -->
      <button id="freshbot-trigger" class="freshbot-trigger shadow-lg" onclick="toggleFreshBot()" aria-label="Open FreshBot AI Assistant">
        <div class="freshbot-trigger-inner">
          <i class="fa-solid fa-robot text-white fs-4 freshbot-icon-robot"></i>
          <i class="fa-solid fa-xmark text-white fs-4 freshbot-icon-close" style="display:none;"></i>
          <span class="freshbot-pulse"></span>
        </div>
        <span class="freshbot-callout-pill" id="freshbotCallout">
          <i class="fa-solid fa-sparkles text-warning me-1"></i> Ask AI Chef & Groceries
        </span>
      </button>

      <!-- Sleek AI Chat Panel -->
      <div id="freshbot-panel" class="freshbot-panel shadow-lg rounded-4 overflow-hidden border-0" aria-hidden="true">
        <!-- Header -->
        <div class="freshbot-header bg-dark text-white p-3 d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center gap-3">
            <div class="freshbot-avatar-head bg-success rounded-circle d-flex align-items-center justify-content-center shadow-sm" style="width: 44px; height: 44px;">
              <i class="fa-solid fa-robot text-white fs-5"></i>
            </div>
            <div>
              <div class="d-flex align-items-center gap-2">
                <h6 class="fw-bold mb-0 text-white">FreshBot AI 2.0</h6>
                <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2 py-0" style="font-size: 0.65rem;">ONLINE</span>
              </div>
              <small class="text-light opacity-75 d-flex align-items-center gap-1" style="font-size: 0.75rem;">
                <span class="pulse-dot bg-success rounded-circle d-inline-block" style="width: 7px; height: 7px;"></span> 1,300+ Products & 50+ Recipes
              </small>
            </div>
          </div>
          <div class="d-flex align-items-center gap-2">
            <button id="expandChatBtn" class="btn btn-sm btn-outline-light rounded-circle" onclick="toggleExpandFreshBot()" title="Expand / Minimize chat panel">
              <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
            </button>
            <button id="clearChatBtn" class="btn btn-sm btn-outline-light rounded-circle" onclick="clearFreshBotChat()" title="Clear chat messages">
              <i class="fa-regular fa-trash-can"></i>
            </button>
            <button id="ttsToggleBtn" class="btn btn-sm btn-outline-light rounded-circle" onclick="toggleSpeechSynthesis()" title="Toggle voice audio response">
              <i class="fa-solid fa-volume-xmark"></i>
            </button>
            <button class="btn btn-sm btn-outline-light rounded-circle" onclick="toggleFreshBot()" title="Close chat">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        <!-- Chat Messages Container -->
        <div class="freshbot-messages p-3" id="freshbot-messages" style="height: 380px; background: #f8fafc; overflow-y: auto;">
          <!-- Dynamically populated -->
        </div>

        <!-- Quick Interaction Suggestions -->
        <div class="freshbot-chips p-2 bg-white border-top d-flex gap-2 overflow-x-auto">
          <button class="btn btn-xs btn-outline-success rounded-pill text-nowrap fw-semibold" onclick="sendBotMessage('add all vegetables in cart')">🥦 Add All Veggies</button>
          <button class="btn btn-xs btn-outline-primary rounded-pill text-nowrap fw-semibold" onclick="sendBotMessage('add all fruits in cart')">🍎 Add All Fruits</button>
          <button class="btn btn-xs btn-outline-danger rounded-pill text-nowrap fw-semibold" onclick="sendBotMessage('Palak Paneer recipe')">🥬 Palak Paneer</button>
          <button class="btn btn-xs btn-outline-warning text-dark rounded-pill text-nowrap fw-semibold" onclick="sendBotMessage('Add ingredients for Mango Lassi to cart')">🥭 Mango Lassi + Cart</button>
          <button class="btn btn-xs btn-outline-success rounded-pill text-nowrap fw-semibold" onclick="sendBotMessage('add all dairy in cart')">🥛 Add All Dairy</button>
          <button class="btn btn-xs btn-outline-dark rounded-pill text-nowrap fw-semibold" onclick="sendBotMessage('Check my delivery status')">📍 Track Order</button>
        </div>

        <!-- Input Bar with Speech Recognition -->
        <div class="freshbot-input-row p-3 bg-white border-top d-flex align-items-center gap-2">
          <button id="chatMicBtn" class="btn btn-light text-muted rounded-circle shadow-sm" onclick="startVoiceChatInput()" title="Voice input (Click to speak)">
            <i class="fa-solid fa-microphone"></i>
          </button>
          <input id="freshbot-input" type="text" class="form-control rounded-pill border bg-light px-3 py-2" placeholder="Ask recipe, product, diet, or cart..." autocomplete="off" onkeydown="if(event.key==='Enter') sendBotMessage()">
          <button class="btn btn-success rounded-circle shadow-sm d-flex align-items-center justify-content-center" style="width: 40px; height: 40px;" onclick="sendBotMessage()" title="Send">
            <i class="fa-solid fa-paper-plane" style="font-size: 0.9rem;"></i>
          </button>
        </div>
      </div>`;

    document.body.appendChild(widget);

    setTimeout(() => {
      showWelcomeMessage();
    }, 600);
  }

  function showWelcomeMessage() {
    appendBotMessage(`👋 Hello! I am your <strong>FreshBot AI Assistant</strong>.<br>
    I can help you find fresh groceries across <strong>1,300+ items</strong>, explore <strong>step-by-step recipes</strong>, add ingredients with 1 click, or track orders!<br><br>
    <em>Try asking: "Palak Paneer recipe", "Find fresh apples", or click a quick suggestion below!</em>`);
  }

  window.clearFreshBotChat = function () {
    const msgs = document.getElementById("freshbot-messages");
    if (!msgs) return;
    msgs.innerHTML = "";
    showWelcomeMessage();
  };

  let botOpen = false;

  window.toggleFreshBot = function () {
    const panel = document.getElementById("freshbot-panel");
    const trigger = document.getElementById("freshbot-trigger");
    const callout = document.getElementById("freshbotCallout");
    if (!panel) return;
    botOpen = !botOpen;
    panel.classList.toggle("open", botOpen);
    trigger?.classList.toggle("active", botOpen);
    
    const robotIcon = trigger?.querySelector(".freshbot-icon-robot");
    const closeIcon = trigger?.querySelector(".freshbot-icon-close");
    if (robotIcon && closeIcon) {
      robotIcon.style.display = botOpen ? "none" : "block";
      closeIcon.style.display = botOpen ? "block" : "none";
    }

    if (callout) {
      callout.style.display = botOpen ? "none" : "inline-flex";
    }

    if (botOpen) {
      document.getElementById("freshbot-input")?.focus();
    }
  };

  window.toggleExpandFreshBot = function () {
    const panel = document.getElementById("freshbot-panel");
    const btn = document.getElementById("expandChatBtn");
    if (!panel) return;
    const isExpanded = panel.classList.toggle("expanded");
    if (btn) {
      btn.innerHTML = isExpanded ? '<i class="fa-solid fa-down-left-and-up-right-to-center"></i>' : '<i class="fa-solid fa-up-right-and-down-left-from-center"></i>';
    }
  };

  window.toggleSpeechSynthesis = function () {
    isSpeechEnabled = !isSpeechEnabled;
    const btn = document.getElementById("ttsToggleBtn");
    if (btn) {
      btn.innerHTML = isSpeechEnabled ? '<i class="fa-solid fa-volume-high text-success"></i>' : '<i class="fa-solid fa-volume-xmark"></i>';
    }
    if (isSpeechEnabled) speakText("Voice answers enabled!");
    else synth?.cancel();
  };

  function speakText(text) {
    if (!isSpeechEnabled || !('speechSynthesis' in window)) return;
    synth.cancel();
    const cleanText = text.replace(/<[^>]*>?/gm, ''); // strip HTML tags
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    synth.speak(utterance);
  }

  window.startVoiceChatInput = function () {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Voice input is supported in Chrome & Edge.");
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.start();

    const micBtn = document.getElementById("chatMicBtn");
    if (micBtn) micBtn.classList.add("btn-danger", "text-white");

    recognition.onresult = function (event) {
      const transcript = event.results[0][0].transcript;
      const input = document.getElementById("freshbot-input");
      if (input) {
        input.value = transcript;
        sendBotMessage();
      }
      if (micBtn) micBtn.classList.remove("btn-danger", "text-white");
    };

    recognition.onerror = recognition.onend = function () {
      if (micBtn) micBtn.classList.remove("btn-danger", "text-white");
    };
  };

  window.sendBotMessage = function (presetMsg) {
    const input = document.getElementById("freshbot-input");
    const msg = presetMsg || (input ? input.value.trim() : "");
    if (!msg) return;
    if (input && !presetMsg) input.value = "";

    appendUserMessage(msg);
    showTypingIndicator();

    setTimeout(() => {
      removeTypingIndicator();
      if (!window.FreshAI) {
        appendBotMessage("AI engine initializing...");
        return;
      }
      const allProds = typeof products !== "undefined" ? products : [];
      const userCart = typeof cart !== "undefined" ? cart : [];
      const resp = window.FreshAI.getBotResponse(msg, allProds, userCart);
      handleBotResponse(resp);
    }, 400);
  };

  function handleBotResponse(resp) {
    if (!resp) return;

    if (resp.text === "__CLEAR_CART__") {
      if (typeof clearCart === "function") clearCart();
      appendBotMessage("🗑️ Cart cleared successfully!");
      return;
    }
    if (resp.text && resp.text.startsWith("__ADD_CART__:")) {
      const name = resp.text.substring(resp.text.indexOf(":") + 1);
      if (typeof addToCart === "function") addToCart(name);
      appendBotMessage(`🛒 Added <strong>${escapeHtml(name)}</strong> to your cart!`);
      return;
    }
    if (resp.text && resp.text.startsWith("__ADD_RECIPE_CART__:")) {
      const recipeId = resp.text.substring(resp.text.indexOf(":") + 1);
      if (window.FreshAI && typeof window.FreshAI.addRecipeToCart === "function") {
        window.FreshAI.addRecipeToCart(recipeId);
      } else if (typeof addRecipeIngredientsToCart === "function") {
        addRecipeIngredientsToCart(recipeId);
      } else {
        appendBotMessage("Could not add recipe ingredients automatically.");
      }
      return;
    }
    appendBotMessage(resp.text);
    speakText(resp.text);
  }

  function appendUserMessage(text) {
    const msgs = document.getElementById("freshbot-messages");
    if (!msgs) return;
    const div = document.createElement("div");
    div.className = "d-flex justify-content-end mb-3";
    div.innerHTML = `
      <div class="bg-success text-white p-3 rounded-4 shadow-sm" style="max-width: 80%; border-bottom-right-radius: 4px !important;">
        ${escapeHtml(text)}
      </div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function appendBotMessage(html) {
    const msgs = document.getElementById("freshbot-messages");
    if (!msgs) return;
    const div = document.createElement("div");
    div.className = "d-flex gap-2 mb-3 align-items-start";
    div.innerHTML = `
      <div class="bg-success text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width: 32px; height: 32px; font-size: 0.8rem;">
        <i class="fa-solid fa-robot"></i>
      </div>
      <div class="bg-white p-3 rounded-4 shadow-sm border text-dark" style="max-width: 85%; border-bottom-left-radius: 4px !important;">
        ${html}
      </div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  // Expose appendBotMessage globally for ai.js and other modules
  window.appendBotMessage = appendBotMessage;

  function showTypingIndicator() {
    const msgs = document.getElementById("freshbot-messages");
    if (!msgs) return;
    const div = document.createElement("div");
    div.id = "bot-typing";
    div.className = "d-flex gap-2 mb-3 align-items-center";
    div.innerHTML = `
      <div class="bg-success text-white rounded-circle d-flex align-items-center justify-content-center" style="width: 32px; height: 32px;">
        <i class="fa-solid fa-robot"></i>
      </div>
      <div class="bg-white p-3 rounded-4 border text-muted small shadow-sm">
        <i class="fa-solid fa-ellipsis fa-beat-fade"></i> FreshBot is thinking...
      </div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function removeTypingIndicator() {
    document.getElementById("bot-typing")?.remove();
  }

  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

})();
