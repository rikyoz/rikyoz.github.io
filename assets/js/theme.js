// Loaded synchronously in <head>, so that a saved theme applies before the first paint.
// Without a saved theme, <html data-color-mode="auto"> follows the system preference via CSS.
(function () {
    'use strict';

    var KEY = 'color-mode';
    var root = document.documentElement;
    var systemDark = window.matchMedia('(prefers-color-scheme: dark)');

    function systemMode() {
        return systemDark.matches ? 'dark' : 'light';
    }

    function currentMode() {
        var mode = root.getAttribute('data-color-mode');
        return mode === 'auto' ? systemMode() : mode;
    }

    // Storage access throws when the browser blocks site data.
    function load() {
        try {
            var saved = localStorage.getItem(KEY);
            return saved === 'light' || saved === 'dark' ? saved : 'auto';
        } catch (e) {
            return 'auto';
        }
    }

    function save(mode) {
        try {
            if (mode === 'auto') {
                localStorage.removeItem(KEY);
            } else {
                localStorage.setItem(KEY, mode);
            }
        } catch (e) { /* the choice lasts until the page is closed */ }
    }

    root.setAttribute('data-color-mode', load());

    document.addEventListener('DOMContentLoaded', function () {
        var button = document.querySelector('.theme-toggle');
        if (!button) {
            return;
        }

        function updateLabel() {
            var label = 'Switch to ' + (currentMode() === 'dark' ? 'light' : 'dark') + ' mode';
            button.setAttribute('aria-label', label);
            button.title = label;
        }

        button.addEventListener('click', function () {
            var next = currentMode() === 'dark' ? 'light' : 'dark';
            // Choosing what the system already uses goes back to following it.
            var mode = next === systemMode() ? 'auto' : next;
            root.setAttribute('data-color-mode', mode);
            save(mode);
            updateLabel();
        });

        if (systemDark.addEventListener) {
            systemDark.addEventListener('change', updateLabel);
        }
        updateLabel();
        button.hidden = false;
    });
})();
