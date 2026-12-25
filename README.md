# Breakline

A single-player browser fighting game with ten CPU opponents. Win two rounds to advance. Lose a match and you can retry the same stage.

## Play on a phone

Open the game in Safari or Chrome and turn the phone sideways to place the controls on either side of the arena. In portrait mode the controls sit below it. Tap the arena to start or continue.

Tilt the stick with your left thumb and attack with your right. Slide between High Guard and Low Guard to switch defenses.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Advance | Right | Hold D or right arrow |
| Retreat and block high | Left | A or left arrow |
| Crouch | Down | S or down arrow |
| Block low | Down-left | A + S |
| Jump | Up, up-left or up-right | W or Up, optionally with left or right |
| Jump attack | Strike or Kick in flight | J or K in flight |
| High attack | Strike or Kick | J or K |
| Low attack | Hold down and tap Strike or Kick | S + J or S + K |
| Parry high or low | Flick right or down-right | Tap D or right arrow, holding S for low |
| Pause | Pause | P or Escape |

Block at the same height as the incoming attack. Three blocks break your guard. A clean kick wins the round. High guard blocks both jump attacks. Return the stick to neutral before jumping again. After a grounded strike connects, immediately follow with a kick.

## Parry timing

Release Advance within 150 ms of pressing it to parry. Movement begins on press. Hold Crouch through release for a low parry. At 60 frames per second, timing is measured from release through the frame of contact. The first 15 frames (250 ms) are active.

- **Frames 1-6** give a perfect parry. Recover one guard segment and stun the opponent for 28 frames. Tap Kick during the flash to punish.
- **Frames 7-15** parry without spending guard. You have 12 frames of stun to counter with Strike if close enough. A kick can reach farther than your strike.
- **Frames 16-25** leave you open. You cannot block, move or attack until recovery ends. A wrong-height attack hits even during the active window.

## Development

Open index.html directly in a browser. No build step or dependencies are required. Run the checks with Node.js from the repository root using `node test.cjs`.

Combat rules and CPU decisions live in combat.js. Input and round flow live in game.js. Sprite rendering and effects live in art.js.
