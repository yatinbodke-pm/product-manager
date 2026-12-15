// Stand-in for Google's gtag/js loader, used only by tests (Google's real script is never copied or loaded).
// Like the real one after consent, it sets the _ga and _ga_<id> cookies, so the cookie checks can fail.
window.__gtagLoads = (window.__gtagLoads || 0) + 1;
document.cookie = '_ga=GA1.1.111111111.1700000000; path=/; max-age=34128000';
document.cookie = '_ga_N64S9HDCKS=GS2.1.s1700000000$o1; path=/; max-age=34128000';
