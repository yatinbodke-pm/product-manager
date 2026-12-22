// Stand-in for Umami's script, used only by tests. It records what the site asks it to send.
window.__umami = [];
window.umami = { track: (name, data) => window.__umami.push([name, data]) };
