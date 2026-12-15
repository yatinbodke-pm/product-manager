# What each step taught

## Step 1
Build so the page still works when its script doesn't: every station's description is written into the page, and the script only tidies it into one panel. Recruiters on locked-down work laptops, search engines and screen readers all get the full content either way.

## Step 2
One page with a menu that stays on screen beats two pages: readers scroll far more readily than they click, so nothing hides behind a link. The catch is that a fixed menu covers whatever you jump to, so every section reserves the menu's real height above its heading.

## Step 3 (analytics removed 15 Dec 2026; the idea still holds)
Count a visit from your own code, not from the script's default, when the address carries information you want to clean up: the page view is sent first (with the `?ref=` code still in the address), then the address is tidied. Tests can run the real third-party script by answering its network calls themselves, so nothing real is ever counted.

## Step 4
Consent is a gate, not a banner: the analytics script is not even requested until the visitor clicks Accept, so "nothing is counted unless you say yes" is true by how the code is built, not by a setting. Tests make this provable by pausing every network request and failing if anything other than a stand-in for Google's script ever leaves.
