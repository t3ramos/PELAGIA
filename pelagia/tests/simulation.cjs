// Load the same unbundled scripts as the browser and expose only the simulation API.
const fs = require('node:fs');
const path = require('node:path');
const modules = ['engine', 'evolution'].map((name) =>
  fs.readFileSync(path.resolve(__dirname, '../' + name + '.js'), 'utf8')
);
const api =
  'return {W,H,GENES,STEP,GOAL,period,dives,inherit,pointAt,hit,simulate,findMiss,clipRoute,lengthOf,newSea,hatch,child,cut,randomStream,seedLife,evolve,simplifyGesture,encode,express};';
module.exports = Function(modules.join('\n') + '\n' + api)();
