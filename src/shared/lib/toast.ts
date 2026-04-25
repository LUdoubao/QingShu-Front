import "@/styles/toast.css";

export const showToast = (message: string, duration = 3000) => {
  const oldToast = document.querySelector(".toast-container");
  if (oldToast) {
    oldToast.remove();
  }

  const toast = document.createElement("div");
  toast.className = "toast-container";
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("toast-visible");
  }, 10);

  setTimeout(() => {
    toast.classList.remove("toast-visible");
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, duration);
};
