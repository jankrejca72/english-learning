import assert from 'node:assert/strict';
import {lessons,correct} from '../js/modules/grammar.js';
assert.equal(lessons.length,12);for(const r of lessons){assert.equal(r[4].filter((_,i)=>correct(r,i)).length,1)}
