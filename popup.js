const inputLinks = document.getElementById("inputLinks");
const successOutput = document.getElementById("successOutput");
const failOutput = document.getElementById("failOutput");
const submitBtn = document.getElementById("submitBtn");
const statusLabel = document.getElementById("status");
const CONCURRENCY_LIMIT = 6;
const REQUEST_TIMEOUT_MS = 8000;

function getLinksFromInput(rawText) {
  return rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function isValidHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function extractEventbriteTicketId(url) {
  try {
    const parsed = new URL(url);
    const match = parsed.pathname.match(/-tickets-(\d+)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function extractTitle(html) {
  // Fast path: regex is cheaper than parsing full DOM.
  const quickMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (quickMatch?.[1]) {
    return quickMatch[1].trim();
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const title = (doc.querySelector("title")?.textContent || "").trim();
  return title;
}

async function fetchPageTitle(url) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(url, { method: "GET", signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  const html = await response.text();
  return extractTitle(html);
}

async function handleSubmit() {
  const links = getLinksFromInput(inputLinks.value);

  if (!links.length) {
    successOutput.value = "";
    failOutput.value = "";
    statusLabel.textContent = "No links found in input.";
    return;
  }

  submitBtn.disabled = true;
  statusLabel.textContent = `Processing ${links.length} link(s)...`;

  const uniqueTasks = [];
  const seenLinks = new Set();

  for (const link of links) {
    if (seenLinks.has(link) || !isValidHttpUrl(link)) {
      continue;
    }
    seenLinks.add(link);

    const ticketId = extractEventbriteTicketId(link);
    if (!ticketId) {
      continue;
    }

    uniqueTasks.push({ link, ticketId });
  }

  if (!uniqueTasks.length) {
    successOutput.value = "";
    failOutput.value = "";
    statusLabel.textContent = "No valid Eventbrite links found.";
    submitBtn.disabled = false;
    return;
  }

  const successTicketIds = new Set();
  const failTicketIds = new Set();
  let processed = 0;
  let cursor = 0;

  async function worker() {
    while (cursor < uniqueTasks.length) {
      const currentIndex = cursor;
      cursor += 1;

      const { link, ticketId } = uniqueTasks[currentIndex];
      try {
        const title = await fetchPageTitle(link);
        if (title !== "Something went wrong") {
          successTicketIds.add(ticketId);
        } else {
          failTicketIds.add(ticketId);
        }
      } catch {
        failTicketIds.add(ticketId);
      } finally {
        processed += 1;
        statusLabel.textContent = `Checking ${processed}/${uniqueTasks.length}...`;
      }
    }
  }

  const workerCount = Math.min(CONCURRENCY_LIMIT, uniqueTasks.length);
  const workers = Array.from({ length: workerCount }, () => worker());
  await Promise.all(workers);

  successOutput.value = Array.from(successTicketIds).join("\n");
  failOutput.value = Array.from(failTicketIds).join("\n");
  statusLabel.textContent = `Done. Success ${successTicketIds.size} | Fail ${failTicketIds.size}.`;
  submitBtn.disabled = false;
}

submitBtn.addEventListener("click", handleSubmit);
