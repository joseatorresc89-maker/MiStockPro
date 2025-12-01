// Utilidad simple para vibraciones / haptics (fallback seguro en web)
export const Haptics = {
  light() {
    if (navigator?.vibrate) navigator.vibrate(10);
  },
  medium() {
    if (navigator?.vibrate) navigator.vibrate([20, 20]);
  },
  heavy() {
    if (navigator?.vibrate) navigator.vibrate([40, 30, 40]);
  },
};
