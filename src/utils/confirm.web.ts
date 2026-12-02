/** Web confirmation dialog (react-native-web's Alert does not show dialogs). */
export function confirmAction(title: string, message: string, _confirmLabel: string): Promise<boolean> {
  return Promise.resolve(window.confirm(`${title}\n\n${message}`));
}
