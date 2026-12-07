/**
 * Web: no confirmation, as in the RealWorld reference frontends (the e2e suite
 * expects Delete to act at once, and browsers dismiss dialogs under test).
 */
export async function confirmAction(
  _title: string,
  _message: string,
  _action: string,
): Promise<boolean> {
  return true;
}
