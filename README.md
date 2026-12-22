# Breakline

A single-player browser fighting game with ten CPU opponents. Win two rounds to advance. Lose a match and you can retry the same stage.

## Play on a phone

Open the game in Safari or Chrome and turn the phone sideways to place the controls on either side of the arena. In portrait mode the buttons sit below it. Tap the arena to start or continue.

Hold a direction with your left thumb and attack with your right. Slide between High Guard and Low Guard to switch defenses.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Advance | Advance | D or right arrow |
| Retreat and block high | High Guard | A or left arrow |
| Crouch | Crouch | S or down arrow |
| Block low | Low Guard | A + S |
| High attack | Strike or Kick | J or K |
| Low attack | Hold Crouch and tap Strike or Kick | S + J or S + K |
| Pause | Pause | P or Escape |

Block at the same height as the incoming attack. Three blocks break your guard. A clean kick wins the round. After a strike connects, immediately follow with a kick.

## Development

Open index.html directly in a browser. No build step or dependencies are required. Run the checks with Node.js from the repository root using `node test.cjs`.

Combat rules and CPU decisions live in combat.js. Input and round flow live in game.js. Sprite rendering and effects live in art.js.
