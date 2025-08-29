#!/bin/bash
echo ">>> Running manual npm install with legacy-peer-deps"
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
exit 0
