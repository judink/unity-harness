# Implement Player Jump

Slug: `player-jump`
Status: example

## Goal

Allow the player to jump once from the ground with consistent gravity and clear landing reset behavior.

## Acceptance Criteria

- pressing jump while grounded launches the player upward
- pressing jump while airborne does not trigger an extra jump
- landing restores the ability to jump again
- no console errors appear during the test scenario

## Verification Plan

- run EditMode tests for player movement logic
- run PlayMode tests for jump and landing behavior
- capture a runtime snapshot while the player exists in the active scene
- review console logs for errors and warnings

## Constraints

- do not redesign the full movement system in the same task
- keep changes limited to jump-related behavior

## Notes

- good first end-to-end harness task for a Unity sample project

