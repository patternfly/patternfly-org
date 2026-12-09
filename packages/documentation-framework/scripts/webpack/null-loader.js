'use strict';

// Minimal replacement for the deprecated `null-loader` package.
// Returns an empty module for the matched imports (used to strip CSS and
// novnc from the SSR/client bundles).
module.exports = function nullLoader() {
  return '';
};

module.exports.pitch = function nullLoaderPitch() {
  return '';
};
