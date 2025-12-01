export function showToast(message, type = "success") {
  const containerId = "mistock-toast-container";
  let container = document.getElementById(containerId);
  if (!container) {
    container = document.createElement("div");
    container.id = containerId;
    container.style.position = "fixed";
    container.style.inset = "0";
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.justifyContent = "center";
    container.style.alignItems = "center";
    container.style.gap = "12px";
    container.style.zIndex = "9999";
    container.style.pointerEvents = "none";
    container.style.background = "rgba(27, 168, 115, 0.08)";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.dataset.type = type;
  const icon = type === "error" ? "⚠️" : type === "info" ? "ℹ️" : "✅";
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(-6px)";
    setTimeout(() => toast.remove(), 200);
  }, 2500);
}
