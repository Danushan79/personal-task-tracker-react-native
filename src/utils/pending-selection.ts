/**
 * A category created from the Create Task screen's "+ New" pill must come back
 * auto-selected (FR-3.4). Route params are the wrong channel for this — they're meant to
 * flow forward, not report a result back up the stack — so this is a one-shot, module-level
 * handoff: the category screen sets it right before `router.back()`, and the task form
 * consumes (and clears) it the moment it regains focus.
 */
let pendingCategoryId: string | null = null;

export function setPendingCategorySelection(id: string): void {
  pendingCategoryId = id;
}

export function consumePendingCategorySelection(): string | null {
  const id = pendingCategoryId;
  pendingCategoryId = null;
  return id;
}
