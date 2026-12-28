/* Home-page effects. Styles live in site.css (section "Home effects").
   Typewriter: the intro paragraph types itself once per browser session.
   Skipped for visitors who prefer reduced motion. */
(function () {
	if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		return;
	}

	function typewriter(p) {
		var seen = false;
		try { seen = sessionStorage.getItem('typed-intro') === '1'; } catch (e) {}
		if (seen) { return; }
		try { sessionStorage.setItem('typed-intro', '1'); } catch (e) {}

		// collect every text node (links keep their markup), then empty them
		var nodes = [];
		var walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null);
		while (walker.nextNode()) { nodes.push(walker.currentNode); }
		var full = nodes.map(function (n) { return n.nodeValue; });

		// reserve the final height so the page below doesn't jump
		p.style.minHeight = p.offsetHeight + 'px';
		p.setAttribute('aria-label', p.textContent);
		nodes.forEach(function (n) { n.nodeValue = ''; });

		var cursor = document.createElement('span');
		cursor.className = 'tw-cursor';
		cursor.setAttribute('aria-hidden', 'true');

		var ni = 0, ci = 0, done = false;

		function placeCursor() {
			var n = nodes[ni] || nodes[nodes.length - 1];
			n.parentNode.insertBefore(cursor, n.nextSibling);
		}

		function finish() {
			if (done) { return; }
			done = true;
			nodes.forEach(function (n, i) { n.nodeValue = full[i]; });
			placeCursor();
			p.style.minHeight = '';
			p.removeAttribute('aria-label');
			p.removeEventListener('click', finish);
			cursor.classList.add('is-done');
			setTimeout(function () {
				if (cursor.parentNode) { cursor.parentNode.removeChild(cursor); }
			}, 2600);
		}

		function tick() {
			if (done) { return; }
			// a few characters per frame keeps the whole intro under ~3s
			for (var k = 0; k < 2; k++) {
				while (ni < nodes.length && ci >= full[ni].length) { ni++; ci = 0; }
				if (ni >= nodes.length) { finish(); return; }
				ci++;
				nodes[ni].nodeValue = full[ni].slice(0, ci);
			}
			placeCursor();
			var ch = full[ni].charAt(ci - 1);
			// tiny pause after punctuation, like a human typist
			setTimeout(tick, /[.,!?)]/.test(ch) ? 140 : 14);
		}

		// clicking the paragraph skips straight to the end
		p.addEventListener('click', finish);
		placeCursor();
		setTimeout(tick, 450);
	}

	var intro = document.querySelector('#Intro .container > p');
	if (intro) { typewriter(intro); }
})();
