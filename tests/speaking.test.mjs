import assert from 'node:assert/strict';
import {prompts,normalize} from '../js/modules/speaking.js';
assert.equal(prompts.length,8);assert.equal(normalize('Good morning!'),'good morning');
