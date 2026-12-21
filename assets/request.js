(() => {
  const form = document.getElementById("inquiry");
  const focus = document.getElementById("focus");
  const context = document.getElementById("context");
  const review = document.getElementById("review");
  const draft = document.getElementById("draft");
  const compose = document.getElementById("compose");
  const recipient = document.getElementById("recipient");
  const status = review.querySelector("[role=status]");
  const instructions = status.textContent;

  form.addEventListener("submit", event => {
    event.preventDefault();
    const { brand, service } = form.dataset;
    const message = [
      `Hi ${brand},`,
      service ? `I'm interested in ${service}.\nFocus: ${focus.value}` : `Topic: ${focus.value}`,
      context.value.trim(),
      service ? "Could you share your pricing and availability?" : "What would you suggest as a next step?"
    ].filter(Boolean).join("\n\n");

    draft.value = message;
    const body = encodeURIComponent(message.replaceAll("\n", "\r\n"));
    compose.href = `${recipient.href}&body=${body}`;
    status.textContent = instructions;
    form.hidden = true;
    review.hidden = false;
    compose.focus();
  });

  document.getElementById("edit").addEventListener("click", () => {
    review.hidden = true;
    form.hidden = false;
    focus.focus();
  });

  document.getElementById("copy").addEventListener("click", async () => {
    const manualCopy = () => {
      draft.focus();
      draft.select();
      status.textContent = "Message selected. Use your device's Copy command, then paste it into your email.";
    };
    if (!navigator.clipboard?.writeText) {
      manualCopy();
      return;
    }
    try {
      await navigator.clipboard.writeText(draft.value);
      status.textContent = "Message copied. Paste it into an email to " + recipient.textContent + ".";
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      console.warn("Clipboard unavailable:", error.name);
      manualCopy();
    }
  });

  form.hidden = false;
})();
