#!/usr/bin/env node
const registry = Object.create(null);
function register(name, fn){ registry[name]=fn; }
function get(name){ return registry[name]; }
function list(){ return Object.keys(registry); }
module.exports = { register, get, list };
