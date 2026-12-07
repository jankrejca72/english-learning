import assert from 'node:assert/strict';
import {phrases,choose} from '../js/modules/phrases.js';
assert.equal(choose('A1').length,8);assert.equal(choose('A2').length,8);assert.equal(new Set(phrases.map(p=>p[2])).size,16);
