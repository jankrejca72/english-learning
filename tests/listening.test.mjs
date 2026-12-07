import assert from 'node:assert/strict';
import {sentences,normalize} from '../js/modules/listening.js';
assert.equal(sentences.length,8);assert.equal(normalize('  Good morning! '),'good morning');
