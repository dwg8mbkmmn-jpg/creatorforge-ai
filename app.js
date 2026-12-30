const $ = (id) => document.getElementById(id);
let currentPrompt = "";
let drafts = JSON.parse(localStorage.getItem("creatorforge-drafts") || "[]");

function notify(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

document.querySelectorAll(".nav").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    document.querySelectorAll(".view").forEach(view => view.classList.add("hidden"));
    $(button.dataset.view + "-view").classList.remove("hidden");
    $("page-title").textContent = button.querySelector("span").textContent;
    if (button.dataset.view === "calendar") renderDrafts();
  });
});

$("generate").addEventListener("click", () => {
  const topic = $("topic").value.trim();
  if (!topic) return notify("Add a video topic first.");
  const platform = $("platform").value;
  const length = $("length").value;
  const style = $("style").value;
  const audience = $("audience").value.trim() || "A general audience";
  const notes = $("notes").value.trim() || "No extra instructions.";
  currentPrompt = `Act as an experienced short-form video scriptwriter.\n\nCreate an original ${length} video for ${platform} about: ${topic}.\n\nTARGET AUDIENCE\n${audience}\n\nSTYLE\n${style}\n\nSTRUCTURE\n1. Open with a specific, curiosity-building hook in the first two seconds.\n2. Deliver the main information in a logical sequence. Keep sentences clear and natural when spoken aloud.\n3. Include a useful example, surprising detail or memorable explanation where appropriate.\n4. Finish with a concise conclusion and a natural call to action that does not feel forced.\n\nQUALITY REQUIREMENTS\n- Make the script engaging without exaggerating or inventing facts.\n- Flag claims that need fact-checking and suggest reliable source types.\n- Avoid clichés, filler and repetitive wording.\n- Include simple visual or on-screen text suggestions alongside the narration.\n- Keep the pacing appropriate for ${length}.\n\nEXTRA INSTRUCTIONS\n${notes}\n\nReturn: a title, 3 alternative hooks, the full timed script, visual suggestions, on-screen captions and a short description.`;
  $("empty-state").classList.add("hidden");
  $("result").classList.remove("hidden");
  $("result-platform").textContent = platform.toUpperCase();
  $("result-length").textContent = length.toUpperCase();
  $("result-title").textContent = topic;
  $("prompt-text").textContent = currentPrompt;
  notify("Your writing prompt is ready.");
});

$("copy-prompt").addEventListener("click", async () => {
  if (!currentPrompt) return;
  try { await navigator.clipboard.writeText(currentPrompt); notify("Prompt copied."); }
  catch { notify("Clipboard access unavailable. Select and copy the prompt."); }
});

$("save-draft").addEventListener("click", () => {
  if (!currentPrompt) return;
  drafts.unshift({ title: $("topic").value.trim(), platform: $("platform").value, prompt: currentPrompt, date: new Date().toLocaleDateString() });
  localStorage.setItem("creatorforge-drafts", JSON.stringify(drafts));
  notify("Draft saved in this browser.");
});

$("make-ideas").addEventListener("click", () => {
  const niche = $("niche").value.trim();
  if (!niche) return notify("Enter a niche first.");
  const angles = [
    `5 things most people misunderstand about ${niche}`,
    `The untold story behind a famous moment in ${niche}`,
    `What would happen if one key rule in ${niche} changed?`,
    `3 beginner mistakes in ${niche} and how to avoid them`,
    `A surprising fact about ${niche} that sounds made up`,
    `How ${niche} could change over the next 10 years`,
    `The biggest myth about ${niche}, explained`,
    `One question about ${niche} that deserves a better answer`
  ];
  $("idea-list").innerHTML = "";
  angles.forEach((idea, index) => {
    const card = document.createElement("div");
    card.className = "idea-card";
    const strong = document.createElement("strong");
    strong.textContent = `IDEA ${String(index + 1).padStart(2, "0")}`;
    card.append(strong, document.createTextNode(idea));
    $("idea-list").append(card);
  });
});

function renderDrafts() {
  $("draft-count").textContent = `${drafts.length} DRAFT${drafts.length === 1 ? "" : "S"}`;
  $("draft-list").innerHTML = "";
  if (!drafts.length) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "No drafts saved yet. Create a prompt in the Script studio and save it here.";
    $("draft-list").append(p);
    return;
  }
  drafts.forEach((draft, index) => {
    const card = document.createElement("div");
    card.className = "draft-card";
    const info = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = draft.title;
    const meta = document.createElement("span");
    meta.className = "muted";
    meta.textContent = `${draft.platform} · Saved ${draft.date}`;
    info.append(title, meta);
    const actions = document.createElement("div");
    const open = document.createElement("button");
    open.className = "secondary";
    open.textContent = "Open";
    open.addEventListener("click", () => {
      $("topic").value = draft.title;
      currentPrompt = draft.prompt;
      $("prompt-text").textContent = draft.prompt;
      $("result-title").textContent = draft.title;
      $("result-platform").textContent = draft.platform.toUpperCase();
      $("empty-state").classList.add("hidden");
      $("result").classList.remove("hidden");
      document.querySelector('[data-view="studio"]').click();
    });
    const remove = document.createElement("button");
    remove.className = "secondary";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => {
      drafts.splice(index, 1);
      localStorage.setItem("creatorforge-drafts", JSON.stringify(drafts));
      renderDrafts();
      notify("Draft deleted.");
    });
    actions.append(open, remove);
    card.append(info, actions);
    $("draft-list").append(card);
  });
}
renderDrafts();
