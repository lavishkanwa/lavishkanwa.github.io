// 1. Default White (Light) / Dark Mode Toggle
const themeBtn = document.getElementById("theme-toggle");

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  const isDark = document.body.classList.contains("dark-mode");
  themeBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
});

// 2. Project Category Filter
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const filter = btn.dataset.filter;
    projectCards.forEach((card) => {
      const category = card.dataset.category;
      card.style.display = filter === "all" || category === filter ? "block" : "none";
    });
  });
});

// 3. Horizontal Slider Controls
const projectsGrid = document.getElementById("projects-grid");
const slidePrev = document.getElementById("slide-prev");
const slideNext = document.getElementById("slide-next");

slidePrev.addEventListener("click", () => {
  projectsGrid.scrollBy({ left: -340, behavior: "smooth" });
});

slideNext.addEventListener("click", () => {
  projectsGrid.scrollBy({ left: 340, behavior: "smooth" });
});

// 4. Fetch Live GitHub Repositories (REST API)
async function loadGitHubRepos() {
  const container = document.getElementById("github-repos");
  const username = "Blackpearlghg";

  try {
    const response = await fetch(
      `https://api.github.com/users/${username}/repos?sort=updated&per_page=6`
    );
    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const repos = await response.json();
    container.innerHTML = "";

    repos.forEach((repo) => {
      const card = document.createElement("article");
      card.className = "card";

      const title = document.createElement("h3");
      title.textContent = repo.name;

      const meta = document.createElement("p");
      meta.className = "tags";
      meta.textContent = `${repo.language || "Other"} · ★ ${repo.stargazers_count}`;

      const desc = document.createElement("p");
      desc.textContent = repo.description || "No description provided.";

      const link = document.createElement("a");
      link.className = "card-link";
      link.href = repo.html_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Open on GitHub →";

      card.append(title, meta, desc, link);
      container.appendChild(card);
    });
  } catch (error) {
    container.innerHTML = `<p class="section-text">Could not load GitHub repos right now (${error.message}).</p>`;
  }
}

loadGitHubRepos();

// 5. RAG Chatbot Widget -> Local Python Backend
const chatToggle = document.getElementById("chat-toggle");
const chatPanel = document.getElementById("chat-panel");
const chatClose = document.getElementById("chat-close");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");

function setChatOpen(open) {
  chatPanel.hidden = !open;
  chatToggle.setAttribute("aria-expanded", String(open));
}

chatToggle.addEventListener("click", () => setChatOpen(chatPanel.hidden));
chatClose.addEventListener("click", () => setChatOpen(false));

function appendMessage(text, role) {
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = chatInput.value.trim();
  if (!question) return;

  appendMessage(question, "user");
  chatInput.value = "";
  const loadingMsg = appendMessage("Thinking...", "bot");

  try {
    const res = await fetch("https://portfolio-rag-backend-psi.vercel.app/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    const sourcesText = Array.isArray(data.sources) && data.sources.length
      ? `\nSources: ${data.sources.join(", ")}`
      : "";
    loadingMsg.textContent = (data.answer || "No answer returned.") + sourcesText;
  } catch (err) {
    loadingMsg.textContent = "Couldn't reach the RAG server at http://127.0.0.1:8000/api/chat.";
  }
});
